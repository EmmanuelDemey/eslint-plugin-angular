'use strict';

// ------------------------------------------------------------------------------
// Requirements
// ------------------------------------------------------------------------------

var rule = require('../rules/module-dependency-limit');
var RuleTester = require('eslint').RuleTester;
var commonFalsePositives = require('./utils/commonFalsePositives');

// ------------------------------------------------------------------------------
// Tests
// ------------------------------------------------------------------------------

var msg = function(count, limit) {
    return 'Too many module dependencies (' + count + '). Maximum allowed is ' + limit + '.';
};

var eslintTester = new RuleTester();
eslintTester.run('module-dependency-limit', rule, {
    valid: [
        'angular.module("app", []);',
        'angular.module("app", ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"]);',
        'angular.module("app", deps);',
        'var deps = ["a", "b"]; angular.module("app", deps);',
        // unresolvable or non-array values are ignored
        'var deps = getDeps(); angular.module("app", deps);',
        {
            code: 'var deps; deps = ["a", "b", "c"]; angular.module("app", deps);',
            options: [2]
        },
        // reassigned variables are ignored, their final value is unknown
        {
            code: 'var deps = ["a", "b", "c"]; deps = ["a"]; angular.module("app", deps);',
            options: [2]
        },
        // module getters are not checked
        'angular.module("app");',
        {
            code: 'angular.module("app", ["a", "b"]);',
            options: [2]
        }
    ].concat(commonFalsePositives),
    invalid: [
        {
            code: 'angular.module("app", ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k"]);',
            errors: [{message: msg(11, 10)}]
        },
        {
            code: 'angular.module("app", ["a", "b", "c"]);',
            options: [2],
            errors: [{message: msg(3, 2)}]
        },
        {
            code: 'angular.module("app", [ngRoute, "b", "c"]);',
            options: [2],
            errors: [{message: msg(3, 2)}]
        },
        {
            code: 'var deps = ["a", "b", "c"]; angular.module("app", deps);',
            options: [2],
            errors: [{message: msg(3, 2), column: 51}]
        },
        {
            code: 'const deps = ["a", "b", "c"]; function init() { angular.module("app", deps); }',
            languageOptions: {ecmaVersion: 2015},
            options: [2],
            errors: [{message: msg(3, 2)}]
        }
    ]
});
