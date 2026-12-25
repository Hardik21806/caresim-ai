from unittest import TestCase
from coach import Index, answer

class TestNotes(TestCase):
    def test_hits(self):
        index = Index()
        for q, expected in [
            ("What would help when Margaret feels cold?", "Warmth and comfort"),
            ("How does scoring work?", "Scoring"),
            ("Why is she embarrassed?", "Privacy and familiarity"),
            ("What if the learner is overwhelmed?", "Student distress"),
            ("What if she refuses?", "Refusal and consent"),
            ("Does she worry about slipping?", "Fear of slipping"),
            ("What is the morning routine?", "Morning routine")]:
            with self.subTest(q=q):
                self.assertEqual(index.search(q)[0][1][1], expected)

    def test_no_context(self):
        self.assertIn("No supporting",answer(Index(),"What's the cricket score?", True))
