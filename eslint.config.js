import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

/** What each layer may not know about. Presentation is the outermost one. */
const FORBIDDEN = {
  domain: ['application', 'infrastructure', 'presentation'],
  application: ['infrastructure', 'presentation'],
  infrastructure: ['presentation'],
}

/** Static and dynamic imports, through the alias or by a relative path. */
const boundary = (layer, others) => {
  const inner = layer !== 'infrastructure'
  const packages = inner ? '|^(react|react-dom|react-router-dom)(\\/|$)' : ''
  const regex = `^(@|\\.{1,2}(\\/\\.\\.)*)\\/(${others.join('|')})(\\/|$)${packages}`
  const message = `The ${layer} layer cannot depend on this one.`
  return {
    files: [`src/${layer}/**/*.{ts,tsx}`],
    // Tests of a rule may feed it the site's real content.
    ignores: ['**/*.test.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [{ regex, message }] }],
      'no-restricted-syntax': [
        'error',
        {
          selector: `ImportExpression[source.value=/${regex}/]`,
          message,
        },
      ],
      ...(inner && {
        'no-restricted-globals': [
          'error',
          'window',
          'document',
          'navigator',
          'localStorage',
        ],
      }),
    },
  }
}

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },
  ...Object.entries(FORBIDDEN).map(([layer, others]) => boundary(layer, others)),
])
