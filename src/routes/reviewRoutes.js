import express from "express";
import protectRoute from "../middleware/auth.middleware.js";
import Review from "../models/Review.js";
import Book from "../models/Book.js";

const router = express.Router();

// Add or update review
router.post('/:bookId', protectRoute(["admin", "student", "user"]), async (req, res) => {
  const { rating, comment } = req.body;
  const { bookId } = req.params;

  console.log("Incoming review POST:", req.originalUrl, "bookId:", bookId, "user:", req.user?._id);
  if (!rating) return res.status(400).json({ message: "Rating is required" });

  try {
    // Check if user already reviewed this book
    let review = await Review.findOne({ user: req.user._id, book: bookId });

    if (review) {
      // Update
      review.rating = rating;
      review.comment = comment;
      await review.save();
    } else {
      // Create
      review = await Review.create({
        user: req.user._id,
        book: bookId,
        rating,
        comment,
      });
    }

    // Update average rating
    const reviews = await Review.find({ book: bookId });
    const avgRating =
      reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;

    await Book.findByIdAndUpdate(bookId, { averageRating: avgRating.toFixed(1) });

    res.status(201).json({ message: "Review submitted", review });
  } catch (error) {
    console.error("Review error:", error.message);
    res.status(500).json({ message: "Server error" });
  }
});

// Get all reviews for a book
router.get("/:bookId", async (req, res) => {
  try {
    const reviews = await Review.find({ book: req.params.bookId })
      .sort({ createdAt: -1 })
      .populate("user", "username profileImage");

    res.json(reviews);
  } catch (error) {
    console.error("Fetch reviews error:", error.message);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
