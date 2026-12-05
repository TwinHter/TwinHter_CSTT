import unittest
from unittest.mock import patch

from db.models import SyntaxKb
from services.kb_analysis_compiler_output import analyze_compiler_output


class TestAnalyzeCompilerOutput(unittest.TestCase):
    @patch("services.kb_analysis_compiler_output.KbCache.get_syntax_rules", return_value=[])
    def test_empty_or_blank_output_returns_empty_list(self, _mock_rules):
        self.assertEqual(analyze_compiler_output(""), [])
        self.assertEqual(analyze_compiler_output("   \n\t\n  "), [])

    @patch("services.kb_analysis_compiler_output.KbCache.get_syntax_rules")
    def test_matches_gpp_error_and_substitutes_placeholder(self, mock_rules):
        mock_rules.return_value = [
            SyntaxKb(
                id="missing_semicolon",
                pattern=r"expected ';' before '([^']+)'",
                type="SYNTAX_ERROR",
                msg="Missing semicolon before '{1}'",
                fix="Add ';' right before '{1}'",
            )
        ]

        raw_output = "<stdin>:5:10: error: expected ';' before 'return'"
        results = analyze_compiler_output(raw_output)

        self.assertEqual(len(results), 1)
        self.assertEqual(results[0]["line"], 5)
        self.assertEqual(results[0]["level"], "SYNTAX_ERROR")
        self.assertEqual(results[0]["message"], "Missing semicolon before 'return'")
        self.assertEqual(results[0]["fix"], "Add ';' right before 'return'")


if __name__ == "__main__":
    unittest.main()
