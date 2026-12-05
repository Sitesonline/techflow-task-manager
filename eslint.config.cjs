const js = require("@eslint/js");
const globals = require("globals");

module.exports = [
    // Ignora arquivos gerados automaticamente
    {
        ignores: [
            "node_modules/**",
            "coverage/**"
        ]
    },

    // Regras recomendadas de qualidade
    js.configs.recommended,

    // Configuração do backend e dos testes
    {
        files: [
            "src/**/*.js",
            "tests/**/*.js",
            "*.cjs"
        ],

        languageOptions: {
            ecmaVersion: "latest",
            sourceType: "commonjs",

            globals: {
                ...globals.node
            }
        }
    },

    // Configuração do frontend
    {
        files: ["public/**/*.js"],

        languageOptions: {
            ecmaVersion: "latest",
            sourceType: "script",

            globals: {
                ...globals.browser
            }
        }
    },

    // Regras adicionais de padronização
    {
        files: ["**/*.{js,cjs}"],

        rules: {
            "no-unused-vars": "error",
            "no-undef": "error",
            "no-var": "error",
            "eqeqeq": ["error", "always"],
            "prefer-const": "error"
        }
    }
];