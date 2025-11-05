/**
 * ESLint Rule: no-direct-dialog-setstate
 *
 * Prevents direct setState calls in Dialog onOpenChange prop
 * Enforces use of cleanup handlers (handleDialogChange from useDialogState)
 *
 * Installation:
 * 1. Copy this file to: .eslint/rules/no-direct-dialog-setstate.js
 * 2. Update .eslintrc.js to include this rule
 *
 * Usage in .eslintrc.js:
 * ```javascript
 * module.exports = {
 *   rules: {
 *     'local/no-direct-dialog-setstate': 'error',
 *   },
 * };
 * ```
 */

module.exports = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Prevent direct setState in Dialog onOpenChange to avoid memory leaks',
      category: 'Best Practices',
      recommended: true,
    },
    fixable: null,
    messages: {
      noDirectSetState:
        'Avoid using direct setState in Dialog onOpenChange. ' +
        'Use handleDialogChange from useDialogState hook instead. ' +
        'This prevents memory leaks and UI unresponsiveness. ' +
        'See: /tmp/dialog_cleanup_prevention_strategy.md',
    },
    schema: [],
  },

  create(context) {
    return {
      JSXAttribute(node) {
        // Only check onOpenChange attributes
        if (node.name?.name !== 'onOpenChange') {
          return;
        }

        // Get parent JSX element
        const parentElement = node.parent;
        if (!parentElement || parentElement.type !== 'JSXOpeningElement') {
          return;
        }

        // Check if parent is a Dialog component
        const elementName = parentElement.name?.name;
        if (!elementName || elementName !== 'Dialog') {
          return;
        }

        // Check the value of onOpenChange
        const value = node.value;
        if (!value || value.type !== 'JSXExpressionContainer') {
          return;
        }

        const expression = value.expression;

        // Pattern 1: Direct setState call - onOpenChange={setIsOpen}
        if (expression.type === 'Identifier') {
          const name = expression.name;

          // Check if it starts with 'set' (setState pattern)
          if (name.startsWith('set')) {
            context.report({
              node: expression,
              messageId: 'noDirectSetState',
              data: {
                setterName: name,
              },
            });
          }
        }

        // Pattern 2: Inline arrow function - onOpenChange={(open) => setIsOpen(open)}
        if (
          expression.type === 'ArrowFunctionExpression' ||
          expression.type === 'FunctionExpression'
        ) {
          const body = expression.body;

          // Check if body is a single setState call
          let callExpression = null;

          if (body.type === 'CallExpression') {
            callExpression = body;
          } else if (body.type === 'BlockStatement' && body.body.length === 1) {
            const statement = body.body[0];
            if (statement.type === 'ExpressionStatement') {
              callExpression = statement.expression;
            }
          }

          if (callExpression && callExpression.type === 'CallExpression') {
            const callee = callExpression.callee;
            if (callee.type === 'Identifier' && callee.name.startsWith('set')) {
              // Only report if there's no cleanup logic (no if statement)
              if (body.type === 'CallExpression' ||
                  (body.type === 'BlockStatement' && body.body.length === 1)) {
                context.report({
                  node: callExpression,
                  messageId: 'noDirectSetState',
                  data: {
                    setterName: callee.name,
                  },
                });
              }
            }
          }
        }
      },
    };
  },
};

/**
 * Test Cases
 *
 * Should FAIL (report error):
 * ❌ <Dialog onOpenChange={setIsOpen}>
 * ❌ <Dialog onOpenChange={(open) => setIsOpen(open)}>
 * ❌ <Dialog onOpenChange={setShowDialog}>
 *
 * Should PASS:
 * ✅ <Dialog onOpenChange={handleDialogChange}>
 * ✅ <Dialog onOpenChange={handleClose}>
 * ✅ <Dialog onOpenChange={(open) => { if (!open) { setIsOpen(false); setItem(null); } }}>
 */
