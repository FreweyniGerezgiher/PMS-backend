module.exports = {
  root: true,
  env: {
    node: true,
    es2022: true,
    jest: true
  },
  extends: ["eslint:recommended"],
  parserOptions: {
    ecmaVersion: 2022,
    sourceType: "script"
  },
  ignorePatterns: ["node_modules/", "docx_extract_tmp/"],
  rules: {
    "no-unused-vars": ["error", { argsIgnorePattern: "^_" }]
  }
};
