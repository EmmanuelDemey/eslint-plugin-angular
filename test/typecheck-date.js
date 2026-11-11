'use strict';

// ------------------------------------------------------------------------------
// Requirements
// ------------------------------------------------------------------------------

var rule = require('../rules/typecheck-date');
var RuleTester = require('eslint').RuleTester;
var commonFalsePositives = require('./utils/commonFalsePositives');

// ------------------------------------------------------------------------------
// Tests
// ------------------------------------------------------------------------------

var eslintTester = new RuleTester();
eslintTester.run('typecheck-date', rule, {
    valid: [
        'angular.isDate(variable)',
        'var input = getInput(); var type = input.attrs.type; if (type === "[object Date]") {}',
        'function check(type) { return type === "[object Date]"; }'
    ].concat(commonFalsePositives),
    invalid: [
        {code: 'Object.prototype.toString.call(variable) === "[object Date]"', errors: [{message: 'You should use the angular.isDate method'}]},
        {code: 'function name(){return variable === "[object Date]";}', errors: [{message: 'You should use the angular.isDate method'}]},
        {code: '"[object Date]" === Object.prototype.toString.call(variable)', errors: [{message: 'You should use the angular.isDate method'}]},
        {code: 'variable === "[object Date]"', errors: [{message: 'You should use the angular.isDate method'}]},
        {code: '"[object Date]" === variable', errors: [{message: 'You should use the angular.isDate method'}]},
        {code: 'Object.prototype.toString.call(variable) !== "[object Date]"', errors: [{message: 'You should use the angular.isDate method'}]},
        {code: '"[object Date]" !== Object.prototype.toString.call(variable)', errors: [{message: 'You should use the angular.isDate method'}]},
        {code: 'variable !== "[object Date]"', errors: [{message: 'You should use the angular.isDate method'}]},
        {code: '"[object Date]" !== variable', errors: [{message: 'You should use the angular.isDate method'}]}
    ]
});
