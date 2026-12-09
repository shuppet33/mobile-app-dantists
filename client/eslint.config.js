const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const stylistic = require('@stylistic/eslint-plugin');
const simpleImportSort = require('eslint-plugin-simple-import-sort');
const unusedImports = require('eslint-plugin-unused-imports');
const prettierRecommended = require('eslint-plugin-prettier/recommended');

module.exports = defineConfig([
    expoConfig,
    { ignores: ['.expo/**', 'dist/**', 'web-build/**', 'android/**', 'ios/**'] },
    {
        files: ['src/**/*.{ts,tsx}'],
        plugins: {
            '@stylistic': stylistic,
            'simple-import-sort': simpleImportSort,
            'unused-imports': unusedImports,
        },
        rules: {
            'simple-import-sort/imports': [
                'error',
                {
                    groups: [
                        ['^react', '^@?\\w'],
                        [
                            '^\\$(screens|components|hooks|services|store|mocks|constants|utils)(/|$)',
                        ],
                        [
                            '^\\.\\.(?!/?$)',
                            '^\\.\\./?$',
                            '^\\./(?=.*/)(?!/?$)',
                            '^\\.(?!/?$)',
                            '^\\./?$',
                        ],
                        ['^.*\\.styles\\u0000?$'],
                    ],
                },
            ],
            'simple-import-sort/exports': 'error',
            'unused-imports/no-unused-imports': 'error',
            '@typescript-eslint/no-unused-vars': [
                'warn',
                {
                    args: 'all',
                    argsIgnorePattern: '^_',
                    caughtErrors: 'all',
                    caughtErrorsIgnorePattern: '^_',
                    destructuredArrayIgnorePattern: '^_',
                    varsIgnorePattern: '^_',
                    ignoreRestSiblings: true,
                },
            ],
            '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
            '@typescript-eslint/consistent-type-imports': 'error',
            '@typescript-eslint/no-explicit-any': 'error',
            '@typescript-eslint/no-non-null-assertion': 'error',
            'react/jsx-curly-brace-presence': ['error', { props: 'never', children: 'never' }],
            'no-console': ['warn', { allow: ['log', 'warn', 'error'] }],
            'no-var': 'error',
            'prefer-const': 'error',
            eqeqeq: 'error',

            'no-nested-ternary': 'error',
            'react/function-component-definition': [
                'error',
                { namedComponents: 'arrow-function', unnamedComponents: 'arrow-function' },
            ],
            '@stylistic/padding-line-between-statements': [
                'error',
                {
                    blankLine: 'always',
                    prev: '*',
                    next: 'return',
                },
                { blankLine: 'always', prev: '*', next: ['function', 'type'] },
                { blankLine: 'always', prev: ['function', 'type'], next: '*' },
            ],
        },
    },
    { files: ['src/**/*.view.tsx'], rules: { 'max-lines': ['error', 150] } },
    prettierRecommended,
    {
        files: ['src/**/*.{ts,tsx}'],
        rules: { 'arrow-body-style': ['error', 'as-needed'] },
    },
]);
