'use strict';

// ------------------------------------------------------------------------------
// Requirements
// ------------------------------------------------------------------------------

var rule = require('../rules/di-limit');
var RuleTester = require('eslint').RuleTester;
var commonFalsePositives = require('./utils/commonFalsePositives');

// ------------------------------------------------------------------------------
// Tests
// ------------------------------------------------------------------------------

var msg = function(count, limit) {
    return 'Too many injected dependencies (' + count + '). Maximum allowed is ' + limit + '.';
};

var eslintTester = new RuleTester();
eslintTester.run('di-limit', rule, {
    valid: [
        'angular.module("").animation("", function(a, b, c, d, e) {});',
        'angular.module("").controller("", function(a, b, c, d, e) {});',
        'angular.module("").directive("", function(a, b, c, d, e) {});',
        'angular.module("").factory("", function(a, b, c, d, e) {});',
        'angular.module("").filter("", function(a, b, c, d, e) {});',
        'angular.module("").service("", function(a, b, c, d, e) {});',
        'angular.module("").config(function(a, b, c, d, e) {});',
        'angular.module("").run(function(a, b, c, d, e) {});',
        'angular.module("").provider("", function(a, b, c, d, e) {this.$get = function(a, b, c, d, e) {};});',
        'angular.module("").component("", {controller: function(a, b, c, d, e) {}});',
        'angular.module("").component("", {controller: "DummyController"});',
        'angular.module("").component("", componentDef);',
        'angular.module("").factory("", ["a", "b", "c", "d", "e", function(a, b, c, d, e) {}]);',
        'angular.module("").factory("", factoryName);',
        'inject(function(a, b, c, d, e) {});',
        // non-DI functions are not limited
        'function notInjected(a, b, c, d, e, f, g) {}',
        {
            code: 'angular.module("").factory("", function(a, b) {});',
            options: [2]
        },
        // Potential crashes
        'angular.module("").controller("", "");',
        'angular.module("").run("");'
    ].concat(commonFalsePositives),
    invalid: [
        {
            code: 'angular.module("").animation("", function(a, b, c, d, e, f) {});',
            errors: [{message: msg(6, 5)}]
        },
        {
            code: 'angular.module("").controller("", function(a, b, c, d, e, f) {});',
            errors: [{message: msg(6, 5)}]
        },
        {
            code: 'angular.module("").directive("", function(a, b, c, d, e, f) {});',
            errors: [{message: msg(6, 5)}]
        },
        {
            code: 'angular.module("").factory("", function(a, b, c, d, e, f) {});',
            errors: [{message: msg(6, 5)}]
        },
        {
            code: 'angular.module("").filter("", function(a, b, c, d, e, f) {});',
            errors: [{message: msg(6, 5)}]
        },
        {
            code: 'angular.module("").service("", function(a, b, c, d, e, f) {});',
            errors: [{message: msg(6, 5)}]
        },
        {
            code: 'angular.module("").config(function(a, b, c, d, e, f) {});',
            errors: [{message: msg(6, 5)}]
        },
        {
            code: 'angular.module("").run(function(a, b, c, d, e, f) {});',
            errors: [{message: msg(6, 5)}]
        },
        {
            code: 'inject(function(a, b, c, d, e, f) {});',
            errors: [{message: msg(6, 5)}]
        },
        {
            code: 'angular.module("").factory("", ["a", "b", "c", "d", "e", "f", function(a, b, c, d, e, f) {}]);',
            errors: [{message: msg(6, 5)}]
        },
        {
            code: 'angular.module("").component("", {controller: function(a, b, c, d, e, f) {}});',
            errors: [{message: msg(6, 5)}]
        },
        {
            code: 'angular.module("").component("", {controller: ["a", "b", "c", "d", "e", "f", function(a, b, c, d, e, f) {}]});',
            errors: [{message: msg(6, 5)}]
        },
        {
            code: 'angular.module("").provider("", function(a, b, c, d, e, f) {this.$get = function(a, b, c, d, e, f) {};});',
            errors: [{message: msg(6, 5)}, {message: msg(6, 5)}]
        },
        {
            code: 'angular.module("").factory("", function(a, b, c) {});',
            options: [2],
            errors: [{message: msg(3, 2)}]
        }
    ]
});
