'use strict';

// ------------------------------------------------------------------------------
// Requirements
// ------------------------------------------------------------------------------

var rule = require('../rules/typecheck-object');
var RuleTester = require('eslint').RuleTester;
var commonFalsePositives = require('./utils/commonFalsePositives');

// ------------------------------------------------------------------------------
// Tests
// ------------------------------------------------------------------------------

var eslintTester = new RuleTester();
eslintTester.run('typecheck-object', rule, {
    valid: [
        'angular.isObject({})',
        'var input = getInput(); var type = input.attrs.type; if (type === "object") {}',
        'function check(type) { return type === "object"; }'
    ].concat(commonFalsePositives),
    invalid: [
        {code: 'typeof variable === "object"', errors: [{message: 'You should use the angular.isObject method'}]},
        {code: 'function name(){return variable === "object";}', errors: [{message: 'You should use the angular.isObject method'}]},
        {code: '"object" === typeof variable', errors: [{message: 'You should use the angular.isObject method'}]},
        {code: 'variable === "object"', errors: [{message: 'You should use the angular.isObject method'}]},
        {code: '"object" === variable', errors: [{message: 'You should use the angular.isObject method'}]},
        {code: 'typeof variable !== "object"', errors: [{message: 'You should use the angular.isObject method'}]},
        {code: '"object" !== typeof variable', errors: [{message: 'You should use the angular.isObject method'}]},
        {code: 'variable !== "object"', errors: [{message: 'You should use the angular.isObject method'}]},
        {code: '"object" !== variable', errors: [{message: 'You should use the angular.isObject method'}]},

        {code: 'Object.prototype.toString.call(variable) === "[object Object]"', errors: [{message: 'You should use the angular.isObject method'}]},
        {code: '"[object Object]" === Object.prototype.toString.call(variable)', errors: [{message: 'You should use the angular.isObject method'}]},
        {code: 'variable === "[object Object]"', errors: [{message: 'You should use the angular.isObject method'}]},
        {code: '"[object Object]" === variable', errors: [{message: 'You should use the angular.isObject method'}]},
        {code: 'Object.prototype.toString.call(variable) !== "[object Object]"', errors: [{message: 'You should use the angular.isObject method'}]},
        {code: '"[object Object]" !== Object.prototype.toString.call(variable)', errors: [{message: 'You should use the angular.isObject method'}]},
        {code: 'variable !== "[object Object]"', errors: [{message: 'You should use the angular.isObject method'}]},
        {code: '"[object Object]" !== variable', errors: [{message: 'You should use the angular.isObject method'}]}
    ]
});
