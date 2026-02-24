import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Login from "./pages/Login";
import { Provider, useSelector } from 'react-redux'
import { store } from "./features/store";
import { setUser, UserState } from "./features/slices/userSlice";
import { useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./lib/firebase";
import { getLoggedInUserData } from "./utils/firebaseUtils";

const queryClient = new QueryClient();

const App = () => {

  return (
    <QueryClientProvider client={queryClient}>
      <Provider store={store}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Navigation />
          </BrowserRouter>
        </TooltipProvider>
      </Provider>
    </QueryClientProvider>
  );
}

const Navigation = () => {
  const user = useSelector((state: { user: UserState }) => state.user.user);

  // useEffect(() => {
  //   const unsubscribe = onAuthStateChanged(auth, (user) => {
  //     if (user) {
  //       store.dispatch(setUser({
  //         uid: user.uid,
  //         email: user.email,
  //         name: null,
  //       }));
  //     } else {
  //       localStorage.clear()
  //       store.dispatch(setUser(null));
  //     }
  //   });

  //   return () => unsubscribe();
  // }, []);

  useEffect(() => {
  const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
    if (firebaseUser) {
      const fullUser = await getLoggedInUserData();
      // console.log(fullUser);

      store.dispatch(setUser({
        uid: firebaseUser.uid,
        email: fullUser.email,
        employee_name: fullUser.employee_name,
        isAdmin: fullUser.isAdmin,
        type: fullUser.type,
        techstack: fullUser.techstack,
      }));

    } else {
      store.dispatch(setUser(null));
    }
  });

  return () => unsubscribe();
}, []);
  

  return (
    <Routes>
      {
        user?.email ? (
          <>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Navigate to="/" replace />} />
          </>
        ) : (
          <>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<Login />} />
          </>
        )
      }
      {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}


export default App;
