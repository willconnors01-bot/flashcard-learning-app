const express = require("express");
const router = express.Router();
const Flashcard = require("../models/Flashcard");

// READ all
router.get("/", async (req, res) => {
  try {
    const cards = await Flashcard.find().sort({ createdAt: -1 });
    res.json(cards);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch flashcards" });
  }
});

// CREATE
router.post("/", async (req, res) => {
  try {
    const { question, answer, deck, difficulty } = req.body;

    const card = await Flashcard.create({
      question,
      answer,
      deck,
      difficulty,
    });

    res.status(201).json(card);
  } catch (error) {
    res.status(400).json({ message: "Failed to create flashcard" });
  }
});

// UPDATE
router.put("/:id", async (req, res) => {
  try {
    const updated = await Flashcard.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ message: "Flashcard not found" });
    }

    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: "Failed to update flashcard" });
  }
});

// MARK AS STUDIED / UNSTUDIED
router.patch("/:id/study", async (req, res) => {
  try {
    const updated = await Flashcard.findByIdAndUpdate(
      req.params.id,
      { studied: req.body.studied },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Flashcard not found" });
    }

    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: "Failed to update study status" });
  }
});

// RESET SESSION
router.patch("/reset/session", async (req, res) => {
  try {
    await Flashcard.updateMany({}, { studied: false });
    res.json({ message: "Study session reset successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to reset study session" });
  }
});

// DELETE
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Flashcard.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: "Flashcard not found" });
    }

    res.json({ message: "Flashcard deleted" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete flashcard" });
  }
});

module.exports = router;