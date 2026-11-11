'use strict';

// ------------------------------------------------------------------------------
// Requirements
// ------------------------------------------------------------------------------

var rule = require('../rules/typecheck-number');
var RuleTester = require('eslint').RuleTester;
var commonFalsePositives = require('./utils/commonFalsePositives');

// ------------------------------------------------------------------------------
// Tests
// ------------------------------------------------------------------------------

var eslintTester = new RuleTester();
eslintTester.run('typecheck-number', rule, {
    valid: [
        'angular.isNumber(1)',
        'var input = getInput(); var type = input.attrs.type; if (type === "number") {}',
        'function check(type) { return type === "number"; }'
    ].concat(commonFalsePositives),
    invalid: [
        {code: 'Object.prototype.toString.call(variable) === "[object Number]"', errors: [{message: 'You should use the angular.isNumber method'}]},
        {code: 'function name(){return variable === "[object Number]";}', errors: [{message: 'You should use the angular.isNumber method'}]},
        {code: '"[object Number]" === Object.prototype.toString.call(variable)', errors: [{message: 'You should use the angular.isNumber method'}]},
        {code: 'variable === "[object Number]"', errors: [{message: 'You should use the angular.isNumber method'}]},
        {code: '"[object Number]" === variable', errors: [{message: 'You should use the angular.isNumber method'}]},
        {code: 'Object.prototype.toString.call(variable) !== "[object Number]"', errors: [{message: 'You should use the angular.isNumber method'}]},
        {code: '"[object Number]" !== Object.prototype.toString.call(variable)', errors: [{message: 'You should use the angular.isNumber method'}]},
        {code: 'variable !== "[object Number]"', errors: [{message: 'You should use the angular.isNumber method'}]},
        {code: '"[object Number]" !== variable', errors: [{message: 'You should use the angular.isNumber method'}]},

        {code: 'typeof variable === "number"', errors: [{message: 'You should use the angular.isNumber method'}]},
        {code: '"number" === typeof variable', errors: [{message: 'You should use the angular.isNumber method'}]},
        {code: 'variable === "number"', errors: [{message: 'You should use the angular.isNumber method'}]},
        {code: '"number" === variable', errors: [{message: 'You should use the angular.isNumber method'}]},
        {code: 'typeof variable !== "number"', errors: [{message: 'You should use the angular.isNumber method'}]},
        {code: '"[object Number]" !== typeof variable', errors: [{message: 'You should use the angular.isNumber method'}]},
        {code: 'variable !== "number"', errors: [{message: 'You should use the angular.isNumber method'}]},
        {code: '"number" !== variable', errors: [{message: 'You should use the angular.isNumber method'}]},
        {code: 'const type = typeof variable; type === "number"', errors: [{message: 'You should use the angular.isNumber method'}]},
        {code: 'let type; type = typeof variable; if (type !== "number") {}', errors: [{message: 'You should use the angular.isNumber method'}]},
        {code: 'var type = Object.prototype.toString.call(variable); "[object Number]" === type', errors: [{message: 'You should use the angular.isNumber method'}]}
    ]
});
