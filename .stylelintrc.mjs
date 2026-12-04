export default {
  extends: ['stylelint-config-standard'],
  rules: {
    // Tailwind v4 is imported by package name: @import "tailwindcss";
    'import-notation': 'string',
  },
};
