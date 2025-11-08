#!/bin/sh
# Git pre-commit hook to prevent dialog cleanup issues
# Install: cp pre-commit-dialog-check.sh .husky/pre-commit && chmod +x .husky/pre-commit

echo "🔍 Checking for dialog cleanup issues..."

# Get list of staged TypeScript/TSX files
STAGED_FILES=$(git diff --cached --name-only --diff-filter=ACM | grep -E '\.(tsx|ts)$')

if [ -z "$STAGED_FILES" ]; then
  echo "✅ No TypeScript files to check"
  exit 0
fi

# Check for direct setState in Dialog onOpenChange
ISSUES=""
for FILE in $STAGED_FILES; do
  # Check if file exists (might be deleted)
  if [ -f "$FILE" ]; then
    # Look for pattern: onOpenChange={set...}
    MATCHES=$(grep -n 'onOpenChange={set[A-Z]' "$FILE" 2>/dev/null || true)

    if [ -n "$MATCHES" ]; then
      ISSUES="$ISSUES\n📁 $FILE:\n$MATCHES\n"
    fi
  fi
done

if [ -n "$ISSUES" ]; then
  echo "❌ ERROR: Found direct setState in Dialog onOpenChange"
  echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
  echo "$ISSUES"
  echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
  echo ""
  echo "🔧 FIX:"
  echo "  1. Use: const { handleDialogChange } = useDialogState<T>()"
  echo "  2. Replace: onOpenChange={setIsOpen}"
  echo "  3. With: onOpenChange={handleDialogChange}"
  echo ""
  echo "📖 Reference: docs/best-practices/dialogs/PREVENTION_GUIDE.md"
  echo ""
  echo "⚠️  To bypass this check (not recommended):"
  echo "    git commit --no-verify"
  echo ""
  exit 1
fi

echo "✅ Dialog cleanup check passed"
exit 0
