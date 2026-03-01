import { 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  collection, 
  query, 
  where, 
  orderBy, 
  serverTimestamp,
  updateDoc,
  increment,
  onSnapshot
} from 'firebase/firestore';
import { db } from '../lib/firebase';

export interface Enrollment {
  id?: string;
  courseId: string;
  courseTitle: string;
  enrollmentDate: any;
  status: 'active' | 'completed' | 'paused';
  thumbnail?: string;
}

export interface Progress {
  courseId: string;
  totalLessons: number;
  completedLessons: number;
  progressPercent: number;
  lastAccessedLesson: string;
  updatedAt: any;
}

export interface Activity {
  id?: string;
  type: 'video' | 'quiz' | 'assignment';
  courseId: string;
  courseTitle: string;
  duration?: number;
  score?: number;
  createdAt: any;
}

export interface Certificate {
  id?: string;
  courseId: string;
  courseTitle: string;
  issuedAt: any;
  certificateUrl?: string;
}

export const enrollInCourse = async (uid: string, enrollment: Enrollment) => {
  const enrollmentRef = doc(collection(db, 'users', uid, 'enrollments'));
  await setDoc(enrollmentRef, {
    ...enrollment,
    enrollmentDate: serverTimestamp(),
    status: 'active'
  });

  // Initialize progress
  const progressRef = doc(db, 'users', uid, 'progress', enrollment.courseId);
  await setDoc(progressRef, {
    courseId: enrollment.courseId,
    totalLessons: 10, // Default or fetch from course data
    completedLessons: 0,
    progressPercent: 0,
    lastAccessedLesson: '',
    updatedAt: serverTimestamp()
  });

  return enrollmentRef.id;
};

export const updateCourseProgress = async (uid: string, courseId: string, completedLessons: number, totalLessons: number, lastLessonId: string) => {
  const progressRef = doc(db, 'users', uid, 'progress', courseId);
  const progressPercent = Math.round((completedLessons / totalLessons) * 100);
  
  await updateDoc(progressRef, {
    completedLessons,
    totalLessons,
    progressPercent,
    lastAccessedLesson: lastLessonId,
    updatedAt: serverTimestamp()
  });

  if (progressPercent === 100) {
    // Issue certificate if not already issued
    const certRef = doc(db, 'users', uid, 'certificates', courseId);
    const certSnap = await getDoc(certRef);
    if (!certSnap.exists()) {
      await setDoc(certRef, {
        courseId,
        issuedAt: serverTimestamp(),
      });
    }
    
    // Update enrollment status
    const enrollmentsRef = collection(db, 'users', uid, 'enrollments');
    const q = query(enrollmentsRef, where('courseId', '==', courseId));
    const querySnapshot = await getDocs(q);
    querySnapshot.forEach(async (document) => {
      await updateDoc(doc(db, 'users', uid, 'enrollments', document.id), {
        status: 'completed'
      });
    });
  }
};

export const logActivity = async (uid: string, activity: Omit<Activity, 'createdAt'>) => {
  const activityRef = doc(collection(db, 'users', uid, 'activity'));
  await setDoc(activityRef, {
    ...activity,
    createdAt: serverTimestamp()
  });
};

export const subscribeToEnrollments = (uid: string, callback: (enrollments: Enrollment[]) => void) => {
  const enrollmentsRef = collection(db, 'users', uid, 'enrollments');
  return onSnapshot(query(enrollmentsRef, orderBy('enrollmentDate', 'desc')), (snapshot) => {
    const enrollments = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Enrollment));
    callback(enrollments);
  });
};

export const subscribeToProgress = (uid: string, callback: (progress: Progress[]) => void) => {
  const progressRef = collection(db, 'users', uid, 'progress');
  return onSnapshot(progressRef, (snapshot) => {
    const progress = snapshot.docs.map(doc => doc.data() as Progress);
    callback(progress);
  });
};

export const subscribeToActivity = (uid: string, callback: (activity: Activity[]) => void) => {
  const activityRef = collection(db, 'users', uid, 'activity');
  return onSnapshot(query(activityRef, orderBy('createdAt', 'desc')), (snapshot) => {
    const activity = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Activity));
    callback(activity);
  });
};

export const subscribeToCertificates = (uid: string, callback: (certificates: Certificate[]) => void) => {
  const certsRef = collection(db, 'users', uid, 'certificates');
  return onSnapshot(query(certsRef, orderBy('issuedAt', 'desc')), (snapshot) => {
    const certs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Certificate));
    callback(certs);
  });
};

export interface AdminProfile {
  id?: string;
  displayName: string;
  email: string;
  role: 'admin';
  createdAt: any;
  lastLoginAt: any;
}

export interface Course {
  id?: string;
  title: string;
  description: string;
  price: number;
  status: 'draft' | 'active' | 'archived';
  totalLessons: number;
  totalDuration: number;
  createdBy: string;
  createdAt: any;
  updatedAt: any;
  thumbnail?: string;
}

export interface Order {
  id?: string;
  userId: string;
  courseId: string;
  courseTitle: string;
  amount: number;
  currency: string;
  paymentStatus: 'paid' | 'pending' | 'failed';
  paymentMethod: string;
  createdAt: any;
}

export interface UserProfile {
  id?: string;
  displayName: string;
  email: string;
  role: 'student';
  registeredAt: any;
  totalCoursesEnrolled: number;
  lastActiveAt: any;
}

export interface Post {
  id?: string;
  title: string;
  content: string;
  status: 'draft' | 'published';
  authorId: string;
  createdAt: any;
  publishedAt?: any;
}

export const subscribeToUserOrders = (uid: string, callback: (orders: Order[]) => void) => {
  const ordersRef = collection(db, 'orders');
  return onSnapshot(query(ordersRef, where('userId', '==', uid), orderBy('createdAt', 'desc')), (snapshot) => {
    const orders = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
    callback(orders);
  });
};

export const subscribeToAdminStats = (callback: (stats: any) => void) => {
  // This is a bit more complex as it involves multiple collections
  // For a real-time dashboard, we can listen to each collection and aggregate
  
  const stats = {
    activeCourses: 0,
    totalStudents: 0,
    totalRevenue: 0,
    newOrdersToday: 0,
    recentSales: [] as Order[]
  };

  const unsubCourses = onSnapshot(query(collection(db, 'courses'), where('status', '==', 'active')), (snap) => {
    stats.activeCourses = snap.size;
    callback({ ...stats });
  });

  const unsubUsers = onSnapshot(query(collection(db, 'users'), where('role', '==', 'student')), (snap) => {
    stats.totalStudents = snap.size;
    callback({ ...stats });
  });

  const unsubOrders = onSnapshot(query(collection(db, 'orders'), where('paymentStatus', '==', 'paid')), (snap) => {
    let revenue = 0;
    let todayCount = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const allOrders = snap.docs.map(doc => {
      const data = doc.data() as Order;
      revenue += data.amount;
      if (data.createdAt?.toDate() >= today) {
        todayCount++;
      }
      return { id: doc.id, ...data };
    });

    stats.totalRevenue = revenue;
    stats.newOrdersToday = todayCount;
    stats.recentSales = allOrders.sort((a, b) => b.createdAt?.toDate() - a.createdAt?.toDate()).slice(0, 5);
    callback({ ...stats });
  });

  return () => {
    unsubCourses();
    unsubUsers();
    unsubOrders();
  };
};

export const subscribeToAllCourses = (callback: (courses: Course[]) => void) => {
  return onSnapshot(query(collection(db, 'courses'), orderBy('createdAt', 'desc')), (snap) => {
    callback(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Course)));
  });
};

export const subscribeToAllOrders = (callback: (orders: Order[]) => void) => {
  return onSnapshot(query(collection(db, 'orders'), orderBy('createdAt', 'desc')), (snap) => {
    callback(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order)));
  });
};

export const subscribeToAllUsers = (callback: (users: UserProfile[]) => void) => {
  return onSnapshot(query(collection(db, 'users'), where('role', '==', 'student')), (snap) => {
    callback(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as UserProfile)));
  });
};

export const subscribeToPublishedCourses = (callback: (courses: Course[]) => void) => {
  return onSnapshot(query(collection(db, 'courses'), where('status', '==', 'active'), orderBy('createdAt', 'desc')), (snap) => {
    callback(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Course)));
  });
};

export const getCourseById = async (courseId: string) => {
  const courseRef = doc(db, 'courses', courseId);
  const snap = await getDoc(courseRef);
  if (snap.exists()) {
    return { id: snap.id, ...snap.data() } as Course;
  }
  return null;
};

export interface Module {
  id?: string;
  courseId: string;
  title: string;
  sortOrder: number;
  lessons?: Lesson[];
}

export interface Lesson {
  id?: string;
  moduleId: string;
  courseId: string;
  title: string;
  videoUrl: string;
  content: string;
  sortOrder: number;
  isPreview: boolean;
}

export const getLessonById = async (lessonId: string) => {
  const lessonRef = doc(db, 'lessons', lessonId);
  const snap = await getDoc(lessonRef);
  if (snap.exists()) {
    return { id: snap.id, ...snap.data() } as Lesson;
  }
  return null;
};

export const getCourseCurriculum = async (courseId: string) => {
  const modulesRef = collection(db, 'modules');
  const q = query(modulesRef, where('courseId', '==', courseId), orderBy('sortOrder', 'asc'));
  const snap = await getDocs(q);
  
  const modules = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Module));
  
  for (const mod of modules) {
    const lessonsRef = collection(db, 'lessons');
    const lq = query(lessonsRef, where('moduleId', '==', mod.id), orderBy('sortOrder', 'asc'));
    const lsnap = await getDocs(lq);
    mod.lessons = lsnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Lesson));
  }
  
  return modules;
};

export const createOrder = async (order: Omit<Order, 'id' | 'createdAt'>) => {
  const orderRef = doc(collection(db, 'orders'));
  await setDoc(orderRef, {
    ...order,
    createdAt: serverTimestamp()
  });
  return orderRef.id;
};

export const saveCourse = async (course: Partial<Course>) => {
  const isNew = !course.id;
  const courseRef = isNew ? doc(collection(db, 'courses')) : doc(db, 'courses', course.id!);
  
  const data = {
    ...course,
    updatedAt: serverTimestamp(),
    ...(isNew ? { createdAt: serverTimestamp() } : {})
  };

  if (isNew) {
    await setDoc(courseRef, data);
  } else {
    await updateDoc(courseRef, data);
  }
  return courseRef.id;
};

export const deleteCourse = async (courseId: string) => {
  await updateDoc(doc(db, 'courses', courseId), { status: 'archived' });
};

export const savePost = async (post: Partial<Post>) => {
  const isNew = !post.id;
  const postRef = isNew ? doc(collection(db, 'posts')) : doc(db, 'posts', post.id!);
  
  const data = {
    ...post,
    createdAt: isNew ? serverTimestamp() : post.createdAt,
    ...(post.status === 'published' ? { publishedAt: serverTimestamp() } : {})
  };

  if (isNew) {
    await setDoc(postRef, data);
  } else {
    await updateDoc(postRef, data);
  }
  return postRef.id;
};
