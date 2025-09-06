import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import VideoManager from '../components/VideoManager';

// Helper function to convert YouTube URL to embed URL
const getYouTubeEmbedUrl = (url) => {
  if (!url) return '';
  
  // Extract video ID from various YouTube URL formats
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  const videoId = (match && match[2].length === 11) ? match[2] : null;
  
  return videoId ? `https://www.youtube.com/embed/${videoId}` : '';
};

const CourseDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [enrolling, setEnrolling] = useState(false);
  const [enrollmentMessage, setEnrollmentMessage] = useState('');
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [cart, setCart] = useState({ items: [] });
  const [addingToCart, setAddingToCart] = useState(false);
  const [cartMessage, setCartMessage] = useState('');
  const [watchedVideos, setWatchedVideos] = useState(new Set());
  const [showPreview, setShowPreview] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    fetchCourseAndEnrollments();
    if (user) {
      fetchCart();
    }
  }, [id, user]);

  const fetchCourseAndEnrollments = async () => {
    try {
      const [courseRes, enrollmentsRes] = await Promise.all([
        axios.get(`/courses/${id}`),
        user ? axios.get('/enrollments/student') : Promise.resolve({ data: [] })
      ]);
      
      const courseData = courseRes.data;
      setCourse(courseData);
      setEnrollments(enrollmentsRes.data);
      
      // Set first video as current if videos exist
      if (courseData.videos && courseData.videos.length > 0) {
        setCurrentVideoIndex(0);
      } else if (courseData.video1) {
        setCurrentVideoIndex(0);
      }
    } catch (error) {
      setError('Failed to fetch course details');
    } finally {
      setLoading(false);
    }
  };

  const fetchCart = async () => {
    try {
      const response = await axios.get('/cart');
      setCart(response.data);
    } catch (error) {
      console.error('Failed to fetch cart:', error);
    }
  };

  // Check if student is enrolled in this course
  const isEnrolled = enrollments.some(enrollment => enrollment.courseId._id === id);
  
  // Check if course is in cart
  const isInCart = cart.items?.some(item => item.courseId._id === id);

  // Get all videos (new format + backward compatibility)
  const getAllVideos = () => {
    if (!course) return [];
    const videos = [];
    if (course.videos && course.videos.length > 0) {
      return course.videos.sort((a, b) => a.order - b.order);
    }
    if (course.video1) videos.push({ title: 'Video 1', url: course.video1, order: 1 });
    if (course.video2) videos.push({ title: 'Video 2', url: course.video2, order: 2 });
    return videos;
  };

  const handleEnroll = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    setEnrolling(true);
    setEnrollmentMessage('');

    try {
      await axios.post('/enrollments', { courseId: id });
      setEnrollmentMessage('Successfully enrolled in the course!');
      // Refresh enrollments
      const enrollmentsRes = await axios.get('/enrollments/student');
      setEnrollments(enrollmentsRes.data);
    } catch (error) {
      setEnrollmentMessage(error.response?.data?.message || 'Failed to enroll in course');
    } finally {
      setEnrolling(false);
    }
  };

  const handleVideoClick = (index) => {
    setCurrentVideoIndex(index);
    markVideoAsWatched(index);
  };

  const markVideoAsWatched = (index) => {
    setWatchedVideos(prev => new Set([...prev, index]));
  };

  const goToPreviousVideo = () => {
    if (currentVideoIndex > 0) {
      setCurrentVideoIndex(currentVideoIndex - 1);
      markVideoAsWatched(currentVideoIndex - 1);
    }
  };

  const goToNextVideo = () => {
    const allVideos = getAllVideos();
    if (currentVideoIndex < allVideos.length - 1) {
      setCurrentVideoIndex(currentVideoIndex + 1);
      markVideoAsWatched(currentVideoIndex + 1);
    }
  };

  const getProgressPercentage = () => {
    const allVideos = getAllVideos();
    if (allVideos.length === 0) return 0;
    return Math.round((watchedVideos.size / allVideos.length) * 100);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAddToCart = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    setAddingToCart(true);
    setCartMessage('');

    try {
      await axios.post('/cart/add', { courseId: id });
      setCartMessage('Course added to cart successfully!');
      fetchCart(); // Refresh cart
    } catch (error) {
      setCartMessage(error.response?.data?.message || 'Failed to add course to cart');
    } finally {
      setAddingToCart(false);
    }
  };

  const handleRemoveFromCart = async () => {
    setAddingToCart(true);
    setCartMessage('');

    try {
      await axios.delete(`/cart/remove/${id}`);
      setCartMessage('Course removed from cart!');
      fetchCart(); // Refresh cart
    } catch (error) {
      setCartMessage(error.response?.data?.message || 'Failed to remove course from cart');
    } finally {
      setAddingToCart(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 to-purple-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-pink-500 mx-auto mb-4"></div>
          <div className="text-xl text-gray-700">Loading course details...</div>
        </div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-red-50 to-pink-100">
        <div className="text-center">
          <div className="text-6xl mb-4">😞</div>
          <div className="text-xl text-red-600">{error || 'Course not found'}</div>
        </div>
      </div>
    );
  }

  const allVideos = getAllVideos();
  const currentVideo = allVideos[currentVideoIndex];
  const progressPercentage = getProgressPercentage();

     return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-pink-50 w-full">
             {/* Course Header Full Width */}
               <div className="w-full bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg py-4 sm:py-6">
          <div className="flex flex-col lg:flex-row justify-between items-start px-4 sm:px-6">
           <div className="flex-1 w-full">
             <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold mb-2 text-left">{course.name}</h1>
             <p className="text-pink-100 text-sm sm:text-lg text-left">By {course.instructor}</p>
               <div className="flex flex-wrap items-center mt-3 gap-2 sm:gap-4">
                <span className={`px-3 py-1 text-sm font-semibold rounded-full ${
                  course.level === 'beginner' ? 'bg-green-500 text-white' :
                  course.level === 'intermediate' ? 'bg-yellow-500 text-white' :
                  'bg-red-500 text-white'
                }`}>
                  {course.level.charAt(0).toUpperCase() + course.level.slice(1)}
                </span>
                <span className="text-pink-100">{course.category}</span>
                {isEnrolled && (
                  <span className="bg-green-500 text-white px-3 py-1 text-sm font-semibold rounded-full">
                    ✓ Enrolled
                  </span>
                )}
                {isInCart && !isEnrolled && (
                  <span className="bg-yellow-500 text-white px-3 py-1 text-sm font-semibold rounded-full">
                    🛒 In Cart
                  </span>
                )}
              </div>
            </div>
                     <div className="text-right mt-4 lg:mt-0 w-full lg:w-auto">
               <div className="text-2xl sm:text-3xl font-bold text-yellow-300">${course.price}</div>
               <div className="text-pink-100 text-sm sm:text-base">{course.duration}</div>
           </div>
        </div>
      </div>

                                                                                                               <div className="w-full py-4 sm:py-6 px-4 sm:px-6 lg:px-8">
        {/* Access Control Message */}
                 {!isEnrolled && (
           <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 sm:p-6 mb-4 sm:mb-6">
             <div className="flex items-start">
               <div className="flex-shrink-0">
                 <svg className="h-5 w-5 sm:h-6 sm:w-6 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                 </svg>
               </div>
               <div className="ml-3">
                 <h3 className="text-base sm:text-lg font-medium text-yellow-800">Course Access Required</h3>
                 <div className="mt-2 text-yellow-700">
                   <p className="text-sm sm:text-base">This course requires enrollment. You can preview the course content or add it to your cart to purchase access.</p>
                 </div>
                                  <div className="mt-4 flex flex-col sm:flex-row justify-start gap-2 sm:gap-3">
                   {isEnrolled ? (
                     <Link
                       to={`/courses/${id}/learn`}
                       className="bg-green-500 text-white px-4 sm:px-6 py-2 rounded-lg hover:bg-green-600 transition duration-200 font-medium text-sm sm:text-base"
                     >
                       🎓 Start Learning
                     </Link>
                   ) : (
                     <button
                       onClick={handleEnroll}
                       disabled={enrolling}
                       className="bg-green-500 text-white px-4 sm:px-6 py-2 rounded-lg hover:bg-green-600 transition duration-200 font-medium disabled:opacity-50 text-sm sm:text-base"
                     >
                       {enrolling ? 'Enrolling...' : 'Enroll Now'}
                     </button>
                   )}
                   <button
                     onClick={() => setShowPreview(!showPreview)}
                     className="bg-pink-500 text-white px-4 py-2 rounded-lg hover:bg-pink-600 transition duration-200 text-sm sm:text-base"
                   >
                     {showPreview ? 'Hide Preview' : 'Show Preview'}
                   </button>
                  {!isInCart ? (
                    <button
                      onClick={handleAddToCart}
                      disabled={addingToCart}
                      className="bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600 transition duration-200 disabled:opacity-50 text-sm sm:text-base"
                    >
                      {addingToCart ? 'Adding...' : 'Add to Cart'}
                    </button>
                  ) : (
                    <button
                      onClick={handleRemoveFromCart}
                      disabled={addingToCart}
                      className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition duration-200 disabled:opacity-50 text-sm sm:text-base"
                    >
                      {addingToCart ? 'Removing...' : 'Remove from Cart'}
                    </button>
                  )}
                </div>
                {cartMessage && (
                  <div className="mt-3 text-sm text-green-600">{cartMessage}</div>
                )}
                {enrollmentMessage && (
                  <div className="mt-3 text-sm text-green-600">{enrollmentMessage}</div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Video Manager for Admin Users */}
        {user && user.role === 'admin' && (
          <div className="mb-8">
            <VideoManager 
              course={course} 
              onVideoUpdate={(updatedCourse) => {
                setCourse(updatedCourse);
                // Reset current video index if needed
                if (currentVideoIndex >= updatedCourse.videos.length) {
                  setCurrentVideoIndex(0);
                }
              }} 
            />
          </div>
        )}

                                   {/* Course Content - Only show if enrolled or preview mode */}
          {(isEnrolled || showPreview) && (
                                                   <div className="w-full grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6 justify-start">
            {/* Course Content Sidebar */}
                                                   <div className="lg:col-span-1 order-2 lg:order-1">
                                 <div className="w-full bg-white rounded-xl shadow-lg p-4 sm:p-6 sticky top-6">
                 <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 sm:mb-6 flex items-center">
                  <span className="mr-2 text-pink-500">📚</span>
                  Course Content
                </h3>
                
                                 {/* Progress Summary */}
                 {isEnrolled && (
                   <div className="bg-gradient-to-r from-pink-50 to-purple-50 rounded-lg p-3 sm:p-4 mb-4 sm:mb-6">
                     <div className="flex items-center justify-between mb-2">
                       <span className="text-xs sm:text-sm font-medium text-gray-700">Progress</span>
                       <span className="text-xs sm:text-sm font-bold text-pink-600">{progressPercentage}%</span>
                     </div>
                     <div className="w-full bg-gray-200 rounded-full h-2">
                       <div 
                         className="bg-gradient-to-r from-pink-500 to-purple-600 h-2 rounded-full transition-all duration-300"
                         style={{ width: `${progressPercentage}%` }}
                       ></div>
                     </div>
                     <div className="text-xs text-gray-500 mt-2">
                       {watchedVideos.size} of {allVideos.length} lessons completed
                     </div>
                   </div>
                 )}

                                 {/* Video Lessons List */}
                 <div className="space-y-2">
                   {allVideos.map((video, index) => {
                     const isActive = currentVideoIndex === index;
                     const isWatched = watchedVideos.has(index);
                     
                     return (
                       <button
                         key={index}
                         onClick={() => handleVideoClick(index)}
                         className={`w-full text-left p-3 sm:p-4 rounded-lg border-2 transition duration-200 ${
                           isActive
                             ? 'border-pink-500 bg-pink-50 text-pink-700 shadow-md'
                             : isWatched
                             ? 'border-green-300 bg-green-50 text-green-700'
                             : 'border-gray-200 hover:border-pink-300 hover:bg-gray-50'
                         }`}
                       >
                         <div className="flex items-center justify-between mb-1 sm:mb-2">
                           <div className="flex items-center">
                             <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center text-xs font-bold mr-2 sm:mr-3 ${
                               isActive 
                                 ? 'bg-pink-500 text-white' 
                                 : isWatched 
                                 ? 'bg-green-500 text-white' 
                                 : 'bg-gray-300 text-gray-600'
                             }`}>
                               {index + 1}
                             </div>
                             <div className="font-medium text-xs sm:text-sm">{video.title}</div>
                           </div>
                           {isWatched && (
                             <svg className="w-3 h-3 sm:w-4 sm:h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                               <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                             </svg>
                           )}
                         </div>
                         {video.duration && (
                           <div className="text-xs text-gray-500 ml-7 sm:ml-9">{video.duration}</div>
                         )}
                       </button>
                     );
                   })}
                 </div>
              </div>
            </div>

                                                   {/* Main Content Area */}
                                                           <div className="lg:col-span-3 order-1 lg:order-2 w-full">
                               {/* Video Player Section */}
                {currentVideo && (
                                                                           <div className="w-full bg-white rounded-xl shadow-lg overflow-hidden mb-4 sm:mb-6">
                   {/* Video Header */}
                   <div className="bg-gradient-to-r from-pink-500 to-purple-600 p-3 sm:p-4">
                     <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-0">
                       <h3 className="text-white font-semibold text-base sm:text-lg">{currentVideo.title}</h3>
                       <button
                         onClick={() => markVideoAsWatched(currentVideoIndex)}
                         className="bg-white text-pink-600 px-3 sm:px-4 py-2 rounded-lg font-medium hover:bg-pink-50 transition duration-200 text-sm sm:text-base"
                       >
                         Mark as Complete
                       </button>
                     </div>
                   </div>

                                     {/* Video Player */}
                   <div className="bg-gradient-to-br from-purple-900 to-purple-700 relative">
                     <div className="aspect-w-16 aspect-h-9">
                       <iframe
                         src={getYouTubeEmbedUrl(currentVideo.url)}
                         title={currentVideo.title}
                         className="w-full h-64 sm:h-80 md:h-96 lg:h-[500px]"
                         frameBorder="0"
                         allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                         allowFullScreen
                       />
                     </div>
                    
                                         {/* Navigation Buttons */}
                     <div className="absolute inset-0 flex items-center justify-between p-2 sm:p-4 pointer-events-none">
                       <button
                         onClick={goToPreviousVideo}
                         disabled={currentVideoIndex === 0}
                         className="bg-black bg-opacity-50 text-white p-2 sm:p-3 rounded-full hover:bg-opacity-70 transition duration-200 pointer-events-auto disabled:opacity-50 disabled:cursor-not-allowed"
                       >
                         <svg className="w-4 h-4 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                         </svg>
                       </button>
                       <button
                         onClick={goToNextVideo}
                         disabled={currentVideoIndex === allVideos.length - 1}
                         className="bg-black bg-opacity-50 text-white p-2 sm:p-3 rounded-full hover:bg-opacity-70 transition duration-200 pointer-events-auto disabled:opacity-50 disabled:cursor-not-allowed"
                       >
                         <svg className="w-4 h-4 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                         </svg>
                       </button>
                     </div>
                  </div>

                                     {/* Video Controls */}
                   <div className="bg-gray-900 p-3 sm:p-4">
                     <div className="flex items-center justify-between">
                       {/* Play/Pause Button */}
                       <button
                         onClick={() => setIsPlaying(!isPlaying)}
                         className="text-white hover:text-pink-400 transition duration-200"
                       >
                         {isPlaying ? (
                           <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="currentColor" viewBox="0 0 20 20">
                             <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                           </svg>
                         ) : (
                           <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="currentColor" viewBox="0 0 20 20">
                             <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                           </svg>
                         )}
                       </button>

                                             {/* Progress Bar */}
                       <div className="flex-1 mx-2 sm:mx-4">
                         <div className="w-full bg-gray-700 rounded-full h-2">
                           <div 
                             className="bg-gradient-to-r from-pink-500 to-purple-600 h-2 rounded-full transition-all duration-300"
                             style={{ width: `${(currentTime / duration) * 100}%` }}
                           ></div>
                         </div>
                       </div>

                       {/* Time Display */}
                       <div className="text-white text-xs sm:text-sm font-mono">
                         {formatTime(currentTime)} / {formatTime(duration)}
                       </div>

                       {/* Volume Control */}
                       <button className="text-white hover:text-pink-400 transition duration-200 ml-2 sm:ml-4">
                         <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="currentColor" viewBox="0 0 20 20">
                           <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.617.793L4.5 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.5l3.883-3.793a1 1 0 011.414.076zM12.293 7.293a1 1 0 011.414 0L15 8.586l1.293-1.293a1 1 0 111.414 1.414L16.414 10l1.293 1.293a1 1 0 01-1.414 1.414L15 11.414l-1.293 1.293a1 1 0 01-1.414-1.414L13.586 10l-1.293-1.293a1 1 0 010-1.414z" clipRule="evenodd" />
                         </svg>
                       </button>

                       {/* Fullscreen Button */}
                       <button className="text-white hover:text-pink-400 transition duration-200 ml-2 sm:ml-4">
                         <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="currentColor" viewBox="0 0 20 20">
                           <path fillRule="evenodd" d="M3 4a1 1 0 011-1h4a1 1 0 010 2H6.414l2.293 2.293a1 1 0 11-1.414 1.414L5 6.414V8a1 1 0 01-2 0V4zm9 1a1 1 0 010-2h4a1 1 0 011 1v4a1 1 0 01-2 0V6.414l-2.293 2.293a1 1 0 11-1.414-1.414L13.586 5H12zm-9 7a1 1 0 012 0v1.586l2.293-2.293a1 1 0 111.414 1.414L6.414 15H8a1 1 0 010 2H4a1 1 0 01-1-1v-4zm13-1a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 010-2h1.586l-2.293-2.293a1 1 0 111.414-1.414L15 13.586V12a1 1 0 011-1z" clipRule="evenodd" />
                         </svg>
                       </button>
                    </div>
                  </div>
                </div>
              )}

                                                           {/* Course Description */}
                <div className="w-full bg-white rounded-xl shadow-lg p-4 sm:p-6 mb-4 sm:mb-6">
                 <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3 sm:mb-4 flex items-center">
                   <span className="mr-2 text-pink-500">📚</span>
                   Course Description
                 </h2>
                 <p className="text-gray-700 leading-relaxed text-sm sm:text-base">{course.description}</p>
               </div>

                                                           {/* Course Details */}
                <div className="w-full bg-white rounded-xl shadow-lg p-4 sm:p-6 mb-4 sm:mb-6">
                 <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6 flex items-center">
                   <span className="mr-2 text-pink-500">ℹ️</span>
                   Course Details
                 </h2>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                                     <div className="bg-gradient-to-br from-pink-50 to-pink-100 p-3 sm:p-4 rounded-lg">
                     <h3 className="font-semibold text-gray-900 mb-1 sm:mb-2 text-sm sm:text-base">Instructor</h3>
                     <p className="text-gray-700 text-sm sm:text-base">{course.instructor}</p>
                   </div>
                   <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-3 sm:p-4 rounded-lg">
                     <h3 className="font-semibold text-gray-900 mb-1 sm:mb-2 text-sm sm:text-base">Duration</h3>
                     <p className="text-gray-700 text-sm sm:text-base">{course.duration}</p>
                   </div>
                   <div className="bg-gradient-to-br from-pink-50 to-purple-50 p-3 sm:p-4 rounded-lg">
                     <h3 className="font-semibold text-gray-900 mb-1 sm:mb-2 text-sm sm:text-base">Level</h3>
                     <span className={`px-2 sm:px-3 py-1 text-xs sm:text-sm font-semibold rounded-full ${
                       course.level === 'beginner' ? 'bg-green-500 text-white' :
                       course.level === 'intermediate' ? 'bg-yellow-500 text-white' :
                       'bg-red-500 text-white'
                     }`}>
                       {course.level.charAt(0).toUpperCase() + course.level.slice(1)}
                     </span>
                   </div>
                   <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-3 sm:p-4 rounded-lg">
                     <h3 className="font-semibold text-gray-900 mb-1 sm:mb-2 text-sm sm:text-base">Category</h3>
                     <p className="text-gray-700 text-sm sm:text-base">{course.category}</p>
                   </div>
                </div>
              </div>

                                                           {/* What You'll Learn */}
                <div className="w-full bg-white rounded-xl shadow-lg p-4 sm:p-6">
                 <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6 flex items-center">
                   <span className="mr-2 text-pink-500">🎯</span>
                   What You'll Learn
                 </h2>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                  {course.whatYouWillLearn && course.whatYouWillLearn.length > 0 ? (
                                         course.whatYouWillLearn.map((item, index) => (
                       <div key={index} className="flex items-start">
                         <svg className="w-4 h-4 sm:w-5 sm:h-5 text-pink-500 mr-2 sm:mr-3 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                         </svg>
                         <span className="text-gray-700 text-sm sm:text-base">{item}</span>
                       </div>
                     ))
                  ) : (
                                         <>
                       <div className="flex items-start">
                         <svg className="w-4 h-4 sm:w-5 sm:h-5 text-pink-500 mr-2 sm:mr-3 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                         </svg>
                         <span className="text-gray-700 text-sm sm:text-base">Comprehensive understanding of the subject matter</span>
                       </div>
                       <div className="flex items-start">
                         <svg className="w-4 h-4 sm:w-5 sm:h-5 text-pink-500 mr-2 sm:mr-3 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                         </svg>
                         <span className="text-gray-700 text-sm sm:text-base">Practical skills and hands-on experience</span>
                       </div>
                       <div className="flex items-start">
                         <svg className="w-4 h-4 sm:w-5 sm:h-5 text-pink-500 mr-2 sm:mr-3 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                         </svg>
                         <span className="text-gray-700 text-sm sm:text-base">Real-world project implementation</span>
                       </div>
                       <div className="flex items-start">
                         <svg className="w-4 h-4 sm:w-5 sm:h-5 text-pink-500 mr-2 sm:mr-3 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                         </svg>
                         <span className="text-gray-700 text-sm sm:text-base">Certificate upon completion</span>
                       </div>
                     </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

                                   {/* Enrollment Required Message */}
          {!isEnrolled && !showPreview && (
            <div className="w-full bg-white rounded-xl shadow-lg p-4 sm:p-8 text-left">
             <div className="text-4xl sm:text-6xl mb-3 sm:mb-4">🔒</div>
             <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3 sm:mb-4">Enrollment Required</h2>
             <p className="text-gray-600 mb-4 sm:mb-6 text-sm sm:text-base">
               To access this course content, you need to be enrolled. Please contact an administrator to enroll you in this course.
             </p>
                          <div className="flex flex-col sm:flex-row justify-start gap-2 sm:gap-4">
                                {isEnrolled ? (
                   <Link
                     to={`/courses/${id}/learn`}
                     className="bg-green-500 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg hover:bg-green-600 transition duration-200 font-medium text-sm sm:text-base"
                   >
                     🎓 Continue Learning
                   </Link>
                 ) : (
                   <button
                     onClick={handleEnroll}
                     disabled={enrolling}
                     className="bg-green-500 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg hover:bg-green-600 transition duration-200 font-medium disabled:opacity-50 text-sm sm:text-base"
                   >
                     {enrolling ? 'Enrolling...' : 'Enroll Now'}
                   </button>
                 )}
                 <button
                   onClick={() => setShowPreview(true)}
                   className="bg-pink-500 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg hover:bg-pink-600 transition duration-200 text-sm sm:text-base"
                 >
                   Preview Course
                 </button>
                {!isInCart ? (
                  <button
                    onClick={handleAddToCart}
                    disabled={addingToCart}
                    className="bg-purple-500 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg hover:bg-purple-600 transition duration-200 disabled:opacity-50 text-sm sm:text-base"
                  >
                    {addingToCart ? 'Adding...' : 'Add to Cart'}
                  </button>
                ) : (
                  <button
                    onClick={handleRemoveFromCart}
                    disabled={addingToCart}
                    className="bg-red-500 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg hover:bg-red-600 transition duration-200 disabled:opacity-50 text-sm sm:text-base"
                  >
                    {addingToCart ? 'Removing...' : 'Remove from Cart'}
                  </button>
                )}
            </div>
            {cartMessage && (
              <div className="mt-4 text-sm text-green-600">{cartMessage}</div>
            )}
            {enrollmentMessage && (
              <div className="mt-4 text-sm text-green-600">{enrollmentMessage}</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseDetail;
