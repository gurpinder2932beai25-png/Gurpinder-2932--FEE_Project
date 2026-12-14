import { windowsReducer, makeWindow, topZIndex, getFocusedId, getNextWindowId } from "../../utils/windows.js";

const notes = { id: "notes", name: "Notes", width: 400, height: 300 };
const shop = { id: "shop", name: "Shop", width: 700, height: 500, route: "/shop" };

const open = (state, app, path) => windowsReducer(state, { type: "open", app, path });

describe("window manager reducer", () => {
  test("opening an app adds a window on top", () => {
    const state = open([], notes, "");
    expect(state).toHaveLength(1);
    expect(state[0]).toMatchObject({ id: "notes", title: "Notes", isMinimized: false, isMaximized: false, zIndex: 1 });
  });

  test("opening the same app again does NOT create a duplicate window", () => {
    let state = open([], notes, "");
    state = open(state, shop, "/shop");
    state = open(state, notes, "");
    expect(state.filter((w) => w.id === "notes")).toHaveLength(1);
    expect(state).toHaveLength(2);
  });

  test("re-opening brings the window to the front and restores it if minimized", () => {
    let state = open([], notes, "");
    state = open(state, shop, "/shop");
    state = windowsReducer(state, { type: "minimize", id: "notes" });
    state = open(state, notes, "");
    const win = state.find((w) => w.id === "notes");
    expect(win.isMinimized).toBe(false);
    expect(win.zIndex).toBeGreaterThan(state.find((w) => w.id === "shop").zIndex);
  });

  test("re-opening a route app updates the page the window shows", () => {
    let state = open([], shop, "/shop");
    state = open(state, shop, "/shop/cart");
    expect(state[0].path).toBe("/shop/cart");
  });

  test("focus raises the window; focusing an unknown id changes nothing", () => {
    let state = open(open([], notes, ""), shop, "/shop");
    state = windowsReducer(state, { type: "focus", id: "notes" });
    expect(getFocusedId(state)).toBe("notes");
    expect(windowsReducer(state, { type: "focus", id: "nope" })).toBe(state);
  });

  test("close removes only that window", () => {
    const state = windowsReducer(open(open([], notes, ""), shop, "/shop"), { type: "close", id: "notes" });
    expect(state.map((w) => w.id)).toEqual(["shop"]);
  });

  test("minimize and toggleMaximize only change the chosen window", () => {
    let state = open(open([], notes, ""), shop, "/shop");
    state = windowsReducer(state, { type: "minimize", id: "notes" });
    state = windowsReducer(state, { type: "toggleMaximize", id: "shop" });
    expect(state.find((w) => w.id === "notes").isMinimized).toBe(true);
    expect(state.find((w) => w.id === "shop")).toMatchObject({ isMaximized: true, isMinimized: false });
    state = windowsReducer(state, { type: "toggleMaximize", id: "shop" });
    expect(state.find((w) => w.id === "shop").isMaximized).toBe(false);
  });

  test("move updates x and y", () => {
    const state = windowsReducer(open([], notes, ""), { type: "move", id: "notes", x: 5, y: 7 });
    expect(state[0]).toMatchObject({ x: 5, y: 7 });
  });

  test("an unknown action returns the same state", () => {
    const state = open([], notes, "");
    expect(windowsReducer(state, { type: "???" })).toBe(state);
  });

  test("the reducer never changes the old state object", () => {
    const state = open([], notes, "");
    const frozen = JSON.stringify(state);
    windowsReducer(state, { type: "move", id: "notes", x: 1, y: 1 });
    expect(JSON.stringify(state)).toBe(frozen);
  });
});

describe("window helpers", () => {
  test("makeWindow never creates a window bigger than the screen", () => {
    window.innerWidth = 400;
    window.innerHeight = 500;
    const win = makeWindow({ id: "x", name: "X", width: 900, height: 900 }, []);
    expect(win.width).toBeLessThanOrEqual(400);
    expect(win.height).toBeLessThanOrEqual(500);
  });

  test("new windows cascade, then start over so they never leave the screen", () => {
    const many = Array.from({ length: 8 }, (_, i) => ({ zIndex: i + 1 }));
    expect(makeWindow(notes, many).x).toBe(makeWindow(notes, []).x);
  });

  test("topZIndex is one more than the highest", () => {
    expect(topZIndex([])).toBe(1);
    expect(topZIndex([{ zIndex: 4 }, { zIndex: 9 }])).toBe(10);
  });

  test("getFocusedId ignores minimized windows", () => {
    expect(getFocusedId([])).toBeNull();
    expect(getFocusedId([{ id: "a", zIndex: 5, isMinimized: true }, { id: "b", zIndex: 2, isMinimized: false }])).toBe("b");
    expect(getFocusedId([{ id: "a", zIndex: 5, isMinimized: true }])).toBeNull();
  });

  describe("getNextWindowId (Alt+Tab)", () => {
    const wins = [
      { id: "a", zIndex: 1, isMinimized: false },
      { id: "b", zIndex: 2, isMinimized: false },
      { id: "c", zIndex: 3, isMinimized: false },
    ];

    test("forward goes to the window just behind the top one", () => {
      expect(getNextWindowId(wins, 1)).toBe("b");
    });

    test("backward brings the bottom window up (wraps around)", () => {
      expect(getNextWindowId(wins, -1)).toBe("a");
    });

    test("returns null when there are no windows and the top one when all are minimized", () => {
      expect(getNextWindowId([], 1)).toBeNull();
      expect(getNextWindowId(wins.map((w) => ({ ...w, isMinimized: true })), 1)).toBe("c");
    });
  });
});
