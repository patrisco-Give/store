import express from "express";
import protectRoute from "../middleware/auth.middleware.js";
import User from "../models/User.js";

const router = express.Router();

/**
 * @route   GET /user/bookmarks
 * @desc    Get all bookmarks of the authenticated user (with pagination)
 */
router.get("/bookmarks", protectRoute(["admin", "student", "user"]), async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const user = await User.findById(req.user._id)
      .populate({
        path: "bookmarks",
        options: {
          skip,
          limit,
          sort: { createdAt: -1 },
        },
        populate: { path: "user", select: "username profileImage" },
      });

    if (!user) return res.status(404).json({ message: "User not found" });

    const totalBookmarks = user.bookmarks.length;

    res.status(200).json({
      bookmarks: user.bookmarks,
      page,
      total: totalBookmarks,
      totalPages: Math.ceil(totalBookmarks / limit),
    });
  } catch (error) {
    console.error("Get bookmarks error:", error.message);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * @route   DELETE /user/bookmarks/:bookId
 * @desc    Remove a bookmark from the authenticated user
 */
router.delete("/bookmarks/:bookId", protectRoute(["admin", "student", "user"]), async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const bookId = req.params.bookId;

    if (!user) return res.status(404).json({ message: "User not found" });

    // Remove bookmark if it exists
    const bookmarkIndex = user.bookmarks.findIndex(id => id.toString() === bookId);
    if (bookmarkIndex === -1) {
      return res.status(404).json({ message: "Bookmark not found" });
    }

    user.bookmarks.splice(bookmarkIndex, 1);

    await user.save();

    res.status(200).json({
      message: "Bookmark removed",
      bookmarks: user.bookmarks,
    });
  } catch (error) {
    console.error("Remove bookmark error:", error.message);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
