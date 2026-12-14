import { create } from "zustand";
import { persist } from "zustand/middleware";

// ZUSTAND store #4: what the user DOES in Nebula OS.
// The dashboard and the start menu read this real data (no made-up numbers):
//   launches      how many times each app was opened   { notes: 3, shop: 1 }
//   recent        the last apps opened, newest first
//   activity      a short log of things that happened
//   ordersPlaced / totalSpent   filled in when the demo checkout is used
export const MAX_RECENT = 5;
export const MAX_ACTIVITY = 30;

let counter = 0;
const makeId = () => Date.now().toString(36) + "-" + (counter++).toString(36);

export const useActivityStore = create(
  persist(
    (set) => ({
      launches: {},
      recent: [],
      activity: [],
      ordersPlaced: 0,
      totalSpent: 0,

      recordLaunch: (appId) =>
        set((state) => ({
          launches: { ...state.launches, [appId]: (state.launches[appId] || 0) + 1 },
          // move the app to the front, no duplicates, keep only the newest few
          recent: [appId, ...state.recent.filter((id) => id !== appId)].slice(0, MAX_RECENT),
        })),

      // type is a short word used for the colored dot: app, shop, movie, account, product, note
      logActivity: (text, type = "app") =>
        set((state) => ({
          activity: [{ id: makeId(), text, type, time: Date.now() }, ...state.activity].slice(0, MAX_ACTIVITY),
        })),

      recordOrder: (amount) =>
        set((state) => ({
          ordersPlaced: state.ordersPlaced + 1,
          totalSpent: Math.round((state.totalSpent + amount) * 100) / 100,
        })),

      clearActivity: () => set({ activity: [], launches: {}, recent: [], ordersPlaced: 0, totalSpent: 0 }),
    }),
    { name: "nebula-activity" }
  )
);
