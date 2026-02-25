import { admins } from "@/constants/constants";
import { auth, db } from "@/lib/firebase";
import {
  Employee,
  GetAllEmployeesOptions,
  GetAllProjectsOptions,
  GetWeeklyDataOptions,
  Project,
  WeeklyData,
} from "@/types/project";
import { ProjectTag } from "@/types/tag";
import { signInWithCustomToken, signInWithEmailAndPassword, signOut } from "firebase/auth";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  updateDoc,
  where,
  writeBatch,
  getDoc,
} from "firebase/firestore";

// auth
// export const signinWithFirebase = async (email: string, password: string) => {
//   try {
//     const userCreds = await signInWithEmailAndPassword(auth, email, password);
//     const user = await userCreds.user;
//     console.log(user.uid)
//     console.log(user)
//     return user;
//   } catch (error) {
//     console.log("error signing in by email", error);
//     throw error;
//   }
// };
export const loginWithCustomToken = async (token: string) => {
  try {
    const userCred = await signInWithCustomToken(auth, token);
    
    console.log("Firebase Auth User:", userCred.user.uid, userCred.user.email);
    
    const fullUserData = await getLoggedInUserData();
    console.log("Firestore Data:", fullUserData);

    return {
      uid: userCred.user.uid,
      email: fullUserData?.email ?? '',
      employee_name: fullUserData?.employee_name ?? '',
      isAdmin: fullUserData?.isAdmin ?? false,
      type: fullUserData?.type ?? '',
      techstack: fullUserData?.techstack ?? [],
    };
  } catch (error) {
    console.error("Custom token login failed:", error);
    throw error;
  }
};
// export const loginWithCustomToken = async (token: string) => {
//   try {
//     const userCred = await signInWithCustomToken(auth, token);

//     const fullUserData = await getLoggedInUserData();

//     const result = {
//     uid: userCred.user.uid,
//     email: fullUserData.email,
//     employee_name: fullUserData.employee_name,
//     isAdmin: fullUserData.isAdmin,
//     type: fullUserData.type,
//     techstack: fullUserData.techstack,
//   };

//   console.log("User Data:", result);

//   return result;
//   } catch (error) {
//     console.error("Custom token login failed:", error);
//     throw error;
//   }
// };
export const signinWithFirebase = async (email: string, password: string) => {
  const userCreds = await signInWithEmailAndPassword(auth, email, password);

  const fullUserData = await getLoggedInUserData();

  return {
    uid: userCreds.user.uid,
    email: fullUserData.email,
    employee_name: fullUserData.employee_name,
    isAdmin: fullUserData.isAdmin,
    type: fullUserData.type,
    techstack: fullUserData.techstack,
  };
};

export const signOutOfFirebase = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.log("error signing out", error);
    throw error;
  }
};

// PROJECTS
export const getAllProjects = async ({
  showArchived = false,
  employee_name = null,
}: GetAllProjectsOptions = {}): Promise<Project[]> => {
  try {
    const projectsArr = [];
    let q = query(
      collection(db, "projects"),
      where("isArchived", "==", showArchived),
    );
    if (employee_name && !admins.some((a) => employee_name === a)) {
      q = query(
        collection(db, "projects"),
        where("isArchived", "==", showArchived),
        where("manager", "==", employee_name),
      );
    }
    const querySnapshot = await getDocs(q);
    querySnapshot.forEach((doc) => {
      projectsArr.push({ id: doc.id, ...doc.data() });
    });
    return projectsArr;
  } catch (error) {
    console.log("error getting project", error);
    throw error;
  }
};

// employees
export const getAllEmployees = async ({
  inactive = false,
}: GetAllEmployeesOptions = {}): Promise<Employee[]> => {
  try {
    const employeesArr = [];
    const q = query(
      collection(db, "employees"),
      where("status", "==", inactive ? "inactive" : "active"),
    );
    const querySnapshot = await getDocs(q);
    querySnapshot.forEach((doc) => {
      employeesArr.push({ ...doc.data(), id: doc.id });
    });

    console.log('employeesArr', employeesArr)
    return employeesArr;
  } catch (error) {
    console.log("error getting employees", error);
    throw error;
  }
};

export const addEmployee = async (
  employee: Omit<Employee, "id">,
): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, "employees"), employee);
    return docRef.id;
  } catch (error) {
    console.log("error adding employee", error);
    throw error;
  }
};

export const addMultipleEmployees = async (
  employees: Omit<Employee, "id">[],
): Promise<void> => {
  try {
    const batch = writeBatch(db);
    const collectionRef = collection(db, "employees");

    employees.forEach((emp) => {
      const docRef = doc(collectionRef);
      batch.set(docRef, emp);
    });
    await batch.commit();
  } catch (error) {
    console.log("error batch adding employees", error);
    throw error;
  }
};

export const updateEmployee = async (employee: Employee): Promise<void> => {
  try {
    await updateDoc(doc(db, "employees", employee.id), {
      ...employee,
      updatedAt: new Date(),
    });
  } catch (error) {
    console.log("error updating employee", error);
    throw error;
  }
};

export const deleteEmployee = async (id: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, "employees", id));
  } catch (error) {
    console.log("error deleting employee", error);
    throw error;
  }
};

// tags
export const getAllTags = async (): Promise<ProjectTag[]> => {
  try {
    const tagsArr = [];
    const querySnapshot = await getDocs(collection(db, "tags"));
    querySnapshot.forEach((doc) => {
      tagsArr.push({ id: doc.id, ...doc.data() });
    });
    return tagsArr;
  } catch (error) {
    console.log("error getting tags", error);
    throw error;
  }
};

export const addTag = async (tag: Omit<ProjectTag, "id">): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, "tags"), tag);
    return docRef.id;
  } catch (error) {
    console.log("error adding tags", error);
    throw error;
  }
};

export const updateTag = async (tag: ProjectTag): Promise<void> => {
  try {
    await updateDoc(doc(db, "tags", tag.id), {
      ...tag,
      updatedAt: new Date(),
    });
  } catch (error) {
    console.log("error updating tags", error);
    throw error;
  }
};

export const deleteTag = async (id: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, "tags", id));
  } catch (error) {
    console.log("error updating tags", error);
    throw error;
  }
};

// HISTORY
// export const getWeeklyHistoryFromFirebase = async ({
//   loggedInEmployeeName,
// }: GetWeeklyDataOptions = {}): Promise<[WeeklyData[], WeeklyData[]]> => {
//   try {
//     const historyArr = [];
//     const allProjectsHistory = [];
//     const q = query(
//       collection(db, "weekly_history"),
//       orderBy("startDate", "desc"),
//       limit(8),
//     );
//     const querySnapshot = await getDocs(q);
//     // let i = 0;
//     querySnapshot.forEach((doc) => {
//       // if(i === 0) return i++;
//       let data: Partial<WeeklyData> = { ...doc.data(), id: doc.id };
//       allProjectsHistory.push({ ...doc.data(), id: doc.id });

//       if (!admins.some((a) => loggedInEmployeeName === a)) {
//         data.projects = data.projects.filter(
//           (p) => p.manager === loggedInEmployeeName,
//         );
//       }
//       historyArr.push(data);
//       // i++
//     });

//     return [historyArr, allProjectsHistory];
//     // return [allProjectsHistory, allProjectsHistory]
//   } catch (error) {
//     console.log("error getting history", error);
//     throw error;
//   }
// };

export const getWeeklyHistoryFromFirebase = async ({
  loggedInEmployeeName,
}: GetWeeklyDataOptions = {}): Promise<[WeeklyData[], WeeklyData[]]> => {
  try {
    const historyArr: WeeklyData[] = [];

    const q = query(
      collection(db, "weekly_history"),
      orderBy("startDate", "desc"),
      limit(8),
    );

    const querySnapshot = await getDocs(q);

    querySnapshot.forEach((docSnap) => {
      const data = { ...docSnap.data(), id: docSnap.id } as WeeklyData;

      data.projects = data.projects.sort((a, b) => {
        if (a.manager === loggedInEmployeeName) return -1;
        if (b.manager === loggedInEmployeeName) return 1;
        return a.manager.localeCompare(b.manager);
      });

      historyArr.push(data);
    });

    // return same data for both (since no filtering)
    return [historyArr, historyArr];
  } catch (error) {
    console.log("error getting history", error);
    throw error;
  }
};

export const getCurrentWeekHistory = async ({
  loggedInEmployeeName,
}: GetWeeklyDataOptions = {}): Promise<WeeklyData | null> => {
  try {
    const q = query(
      collection(db, "weekly_history"),
      orderBy("startDate", "desc"),
      limit(1), 
    );

    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      return null;
    }

    const docSnap = querySnapshot.docs[0];
    const data = { ...docSnap.data(), id: docSnap.id } as WeeklyData;

    // Optional: Sort projects (same logic you used before)
    if (loggedInEmployeeName) {
      data.projects = data.projects.sort((a, b) => {
        if (a.manager === loggedInEmployeeName) return -1;
        if (b.manager === loggedInEmployeeName) return 1;
        return a.manager.localeCompare(b.manager);
      });
    }
    
    return data;
  } catch (error) {
    console.log("error getting current week history", error);
    throw error;
  }
};

export const addHistory = async (history: WeeklyData): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, "weekly_history"), history);
    return docRef.id;
  } catch (error) {
    console.log("error adding history", error);
    throw error;
  }
};

export const updateHistoricProject = async (
  id: string,
  projects: Project[],
): Promise<void> => {
  try {
    const fullUserData = await getLoggedInUserData();

    // console.log("Full user data:", fullUserData);
    // return fullUserData;
    await updateDoc(doc(db, "weekly_history", id), {
      projects: projects,
    });
  } catch (error) {
    console.log("error editing historic project", error);
    throw error;
  }
};

// =----------------------------------------------------------=
export const getLoggedInUserData = async () => {
  const currentUser = auth.currentUser;

  if (!currentUser) {
    throw new Error("No user logged in");
  }

  const q = query(
    collection(db, "employees"),
    where("email", "==", currentUser.email),
  );

  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    throw new Error("User document not found in employees collection");
  }

  const userDoc = snapshot.docs[0];

  return {
    docId: userDoc.id, // yyOdG3kHTkrW2bGgz1UV
    ...userDoc.data(),
  };
};
