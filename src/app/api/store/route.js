// src/store/route.js

// ✅ Prevent reinitializing userReplies on every import
if (!global.userReplies) {
  global.userReplies = {};
}

export const userReplies = global.userReplies;
