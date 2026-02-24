import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

interface User {
  uid: string;
  email: string | null;
  name?: string | null;
  // edit
  isAdmin?: boolean;
  type?: string;
  techstack?: string;
}

// Define the TS type for the user slice's state
export interface UserState {
  user: User | null;
}

// Define the initial value for the slice state
const initialState: UserState = {
  user: null,
};

// Slices contain Redux reducer logic for updating state, and
// generate actions that can be dispatched to trigger those updates.
export const userSlice = createSlice({
  name: "user",
  initialState,
  // The `reducers` field lets us define reducers and generate associated actions
  reducers: {
    setUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
    },
  },
});

// Export the generated action creators for use in components
export const { setUser } = userSlice.actions;

// Export the slice reducer for use in the store configuration
export default userSlice.reducer;
