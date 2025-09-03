import express from "express";
import cloudinary from "../lib/cloudinary.js";
import Book from "../models/Book.js";
import User from "../models/User.js";
import protectRoute from "../middleware/auth.middleware.js";

const router = express.Router();

// Upload a new book
router.post("/", protectRoute(["admin", "student", "user"]), async (req, res) => {
  try {
    const { title, caption, rating, image, file, category, tags } = req.body;

    if (!image || !title || !caption || !rating || !file || !category || !tags) {
      return res.status(400).json({ message: "Please provide all fields including file" });
    }

    // Upload image to Cloudinary
    const imageUpload = await cloudinary.uploader.upload(image);
    const imageUrl = imageUpload.secure_url;

    // Upload file to Cloudinary (e.g., PDF, DOCX)
    const fileUpload = await cloudinary.uploader.upload(file, {
      resource_type: "raw",
    });
    const fileUrl = fileUpload.secure_url;

    // Save to database
    const newBook = await Book.create({
      title,
      caption,
      image: imageUpload.secure_url,
      fileUrl: fileUpload.secure_url,
      category,
      tags,
      rating,
      user: req.user.id,
    });

    await newBook.save();
    res.status(201).json(newBook);
  } catch (error) {
    console.error("Error creating book", error);
    res.status(500).json({ message: error.message });
  }
});

// Paginated fetch with category filter
router.get("/", protectRoute(["admin", "student", "user"]), async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { category } = req.query;

    // Build filter query
    let filter = {};
    if (category && category !== "All") {
      filter.category = new RegExp(`^${category}$`, "i"); // case-insensitive match
    }

    const books = await Book.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("user", "username profileImage");

    const totalBooks = await Book.countDocuments(filter);

    res.status(200).json({
      books,
      currentPage: page,
      totalBooks,
      totalPages: Math.ceil(totalBooks / limit),
    });
  } catch (error) {
    console.error("Error in get all books route", error);
    res.status(500).json({ message: "Internal server error" });
  }
});


// Get books uploaded by the logged-in user
router.get("/user", protectRoute(["admin", "student", "user"]), async (req, res) => {
  try {
    const books = await Book.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ books });
  } catch (error) {
    console.error("Get user books error:", error.message);
    res.status(500).json({ message: "Server error" });
  }
});

// Delete a book
router.delete("/:id", protectRoute(["admin"]), async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: "Book not found" });

    if (book.user.toString() !== req.user._id.toString())
      return res.status(401).json({ message: "Unauthorized" });

    // Delete image from Cloudinary
    if (book.image?.includes("cloudinary")) {
      try {
        const publicId = book.image.split("/").pop().split(".")[0];
        await cloudinary.uploader.destroy(publicId);
      } catch (err) {
        console.warn("Error deleting image from Cloudinary:", err.message);
      }
    }

    // Delete file from Cloudinary
    if (book.fileUrl?.includes("cloudinary")) {
      try {
        const publicId = book.fileUrl.split("/").pop().split(".")[0];
        await cloudinary.uploader.destroy(publicId, { resource_type: "raw" });
      } catch (err) {
        console.warn("Error deleting file from Cloudinary:", err.message);
      }
    }

    await book.deleteOne();
    res.json({ message: "Book deleted successfully" });
  } catch (error) {
    console.error("Error deleting book", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Fetch a single book by ID
router.get("/:id", protectRoute(["admin", "student", "user"]), async (req, res) => {
  try {
    const book = await Book.findById(req.params.id).populate("user", "username profileImage");
    if (!book) return res.status(404).json({ message: "Book not found" });

    res.status(200).json(book);
  } catch (error) {
    console.error("Error fetching book by ID:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Get all books by specific author
router.get("/author/:userId", protectRoute(["admin", "student", "user"]), async (req, res) => {
  try {
    const books = await Book.find({ user: req.params.userId })
      .sort({ createdAt: -1 })
      .populate("user", "username profileImage");

    res.status(200).json(books);
  } catch (error) {
    console.error("Error fetching books by user ID:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Save or remove a book from bookmarks (toggle)
router.post("/:id/bookmark", protectRoute(["admin", "student", "user"]), async (req, res) => {
  try {
    const bookId = req.params.id;
    const user = await User.findById(req.user._id);

    if (!user) return res.status(404).json({ message: "User not found" });

    const alreadyBookmarked = user.bookmarks.includes(bookId);

    if (alreadyBookmarked) {
      // Remove bookmark
      user.bookmarks = user.bookmarks.filter(id => id.toString() !== bookId);
    } else {
      // Add bookmark
      user.bookmarks.push(bookId);
    }

    await user.save();

    res.status(200).json({
      message: alreadyBookmarked ? "Removed from bookmarks" : "Added to bookmarks",
      bookmarks: user.bookmarks,
    });
  } catch (error) {
    console.error("Error bookmarking book:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
});


export default router;