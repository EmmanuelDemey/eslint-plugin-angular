'use strict';

// ------------------------------------------------------------------------------
// Requirements
// ------------------------------------------------------------------------------

var rule = require('../rules/di-unused');
var RuleTester = require('eslint').RuleTester;
var commonFalsePositives = require('./utils/commonFalsePositives');
var typescriptParser = require('@typescript-eslint/parser');

function ts(code) {
    return {code: code, languageOptions: {parser: typescriptParser}};
}

// ------------------------------------------------------------------------------
// Tests
// ------------------------------------------------------------------------------

var eslintTester = new RuleTester();
eslintTester.run('di-unused', rule, {
    valid: [
        'angular.module("").controller("", function($q) {return $q;});',
        'angular.module("").controller("", function controller($q) {return $q;});',
        'angular.module("").controller("", ["$q", function($q) {return $q;}]);',
        'angular.module("").animation("", function($q) {return $q;});',
        'angular.module("").animation("", function animation($q) {return $q;});',
        'angular.module("").animation("", ["$q", function($q) {return $q;}]);',
        'angular.module("").directive("", function($q) {return $q;});',
        'angular.module("").directive("", function directive($q) {return $q;});',
        'angular.module("").directive("", ["$q", function($q) {return $q;}]);',
        'angular.module("").factory("", function($q) {return $q;});',
        'angular.module("").factory("", function factory($q) {return $q;});',
        'angular.module("").factory("", ["$q", function($q) {return $q;}]);',
        'angular.module("").factory("", function($q) {return function() {return $q;};});',
        'angular.module("").factory("", function() {var myVar;});',
        'angular.module("").filter("", function($q) {return $q;});',
        'angular.module("").filter("", function filter($q) {return $q;});',
        'angular.module("").filter("", ["$q", function($q) {return $q;}]);',
        'angular.module("").provider("", function($httpProvider) {return $httpProvider;});',
        'angular.module("").provider("", function provider($httpProvider) {return $httpProvider;});',
        'angular.module("").provider("", ["$$httpProvider", function($$httpProvider) {return $$httpProvider;}]);',
        'angular.module("").service("", function($q) {return $q;});',
        'angular.module("").service("", function service($q) {return $q;});',
        'angular.module("").service("", ["$q", function($q) {return $q;}]);',
        'angular.module("").config(function($httpProvider) {$httpProvider.defaults.headers.post.answer="42"})',
        'angular.module("").config(function config($httpProvider) {$httpProvider.defaults.headers.post.answer="42"})',
        'angular.module("").config(["$httpProvider", function($httpProvider) {$httpProvider.defaults.headers.post.answer="42"}]);',
        'angular.module("").run(function($q) {$q()})',
        'angular.module("").run(function run($q) {$q()})',
        'angular.module("").run(["$q", function($q) {return $q;}]);',
        'inject(function($q) {_$q_ = $q;});',
        'inject(function inject($q) {_$q_ = $q;});',
        'angular.module("").provider("", function() {this.$get = function($q) {return $q};});',
        'angular.module("").provider("", function() {this.$get = ["$q", function($q) {return $q}];});',
        // Potential crashes
        'angular.module("").animation("", "");',
        'angular.module("").config("");',
        'angular.module("").controller("", "");',
        'angular.module("").directive("", "");',
        'angular.module("").factory("", "");',
        'angular.module("").filter("", "");',
        'angular.module("").provider("", "");',
        'angular.module("").run("");',
        'angular.module("").service("", "");',
        // classes
        'class Ctrl { constructor($http) { this.$http = $http; } } angular.module("").controller("", Ctrl);',
        'angular.module("").service("", class { constructor($q) { this.$q = $q; } });',
        'angular.module("").service("", ["$q", class { constructor($q) { this.$q = $q; } }]);',
        'class Ctrl { } angular.module("").controller("", Ctrl);',
        // TypeScript constructor parameter properties
        ts('class Ctrl { constructor(private $http: any) {} load() { return this.$http.get(""); } } angular.module("").controller("", Ctrl);'),
        ts('class Ctrl { constructor(private readonly $http: any) {} load() { return () => this.$http; } } angular.module("").controller("", Ctrl);'),
        ts('class Ctrl { constructor(public $http: any) {} } angular.module("").controller("", Ctrl);'),
        ts('class Ctrl { constructor(protected $http: any) {} } angular.module("").controller("", Ctrl);'),
        ts('class Ctrl { constructor(readonly $http: any) {} } angular.module("").controller("", Ctrl);'),
        ts('class Ctrl { constructor(private $http: any) { $http.get(""); } } angular.module("").controller("", Ctrl);')
    ].concat(commonFalsePositives),
    invalid: [
        // classes
        {
            code: 'class Ctrl { constructor($http, $q) { this.$http = $http; } } angular.module("").controller("", Ctrl);',
            errors: [{message: 'Unused injected value $q'}]
        }, {
            code: 'angular.module("").service("", ["$q", class { constructor($q) {} }]);',
            errors: [{message: 'Unused injected value $q'}]
        },
        // TypeScript constructor parameter properties
        Object.assign(ts('class Ctrl { constructor(private $http: any, private $q: any) {} load() { return this.$http; } } angular.module("").controller("", Ctrl);'), {
            errors: [{message: 'Unused injected value $q'}]
        }),
        Object.assign(ts('class Ctrl { constructor(private readonly $q: any) {} } angular.module("").controller("", Ctrl);'), {
            errors: [{message: 'Unused injected value $q'}]
        }),
        Object.assign(ts('class Ctrl { constructor(private $q: any) {} load() { this.$q = null; } } angular.module("").controller("", Ctrl);'), {
            errors: [{message: 'Unused injected value $q'}]
        }),
        Object.assign(ts('class Ctrl { constructor($q: any) {} } angular.module("").controller("", Ctrl);'), {
            errors: [{message: 'Unused injected value $q'}]
        }),
        // animation
        {
            code: 'angular.module("").animation("", function($q) {});',
            errors: [{message: 'Unused injected value $q'}]
        }, {
            code: 'angular.module("").animation("", function animation($q) {});',
            errors: [{message: 'Unused injected value $q'}]
        }, {
            code: 'angular.module("").animation("", ["q", function($q) {}]);',
            errors: [{message: 'Unused injected value $q'}]
        }, {
            code: 'var app = angular.module(""); app.animation("", function($q) {});',
            errors: [{message: 'Unused injected value $q'}]
        }, {
            code: 'angular.module("").animation("", fn); function fn($q) {}',
            errors: [{message: 'Unused injected value $q'}]
        },
        // controller
        {
            code: 'angular.module("").controller("", function($q) {});',
            errors: [{message: 'Unused injected value $q'}]
        }, {
            code: 'angular.module("").controller("", function controller($q) {});',
            errors: [{message: 'Unused injected value $q'}]
        }, {
            code: 'angular.module("").controller("", ["q", function($q) {}]);',
            errors: [{message: 'Unused injected value $q'}]
        }, {
            code: 'var app = angular.module(""); app.controller("", function($q) {});',
            errors: [{message: 'Unused injected value $q'}]
        }, {
            code: 'angular.module("").controller("", fn); function fn($q) {}',
            errors: [{message: 'Unused injected value $q'}]
        },
        {
            code: 'angular.module("").controller("", ["$q", ($q) => {}]);',
            languageOptions: {ecmaVersion: 6},
            errors: [{message: 'Unused injected value $q'}]
        },
        {
            code: 'angular.module("").controller("", ($q) => {});',
            languageOptions: {ecmaVersion: 6},
            errors: [{message: 'Unused injected value $q'}]
        },
        // directive
        {
            code: 'angular.module("").directive("", function($q) {});',
            errors: [{message: 'Unused injected value $q'}]
        }, {
            code: 'angular.module("").directive("", function directive($q) {});',
            errors: [{message: 'Unused injected value $q'}]
        }, {
            code: 'angular.module("").directive("", ["q", function($q) {}]);',
            errors: [{message: 'Unused injected value $q'}]
        }, {
            code: 'var app = angular.module(""); app.directive("", function($q) {});',
            errors: [{message: 'Unused injected value $q'}]
        }, {
            code: 'angular.module("").directive("", fn); function fn($q) {}',
            errors: [{message: 'Unused injected value $q'}]
        },
        // factory
        {
            code: 'angular.module("").factory("", function($q) {});',
            errors: [{message: 'Unused injected value $q'}]
        },
        {
            code: 'angular.module("").factory("", function factory($q) {});',
            errors: [{message: 'Unused injected value $q'}]
        },
        {
            code: 'angular.module("").factory("", $q => {});',
            errors: [{message: 'Unused injected value $q'}],
            languageOptions: {ecmaVersion: 6}
        }, {
            code: 'angular.module("").factory("", ["q", function($q) {}]);',
            errors: [{message: 'Unused injected value $q'}]
        }, {
            code: 'angular.module("").factory("", ["q", $q => {}]);',
            errors: [{message: 'Unused injected value $q'}],
            languageOptions: {ecmaVersion: 6}
        }, {
            code: 'var app = angular.module(""); app.factory("", function($q) {});',
            errors: [{message: 'Unused injected value $q'}]
        }, {
            code: 'angular.module("").factory("", fn); function fn($q) {}',
            errors: [{message: 'Unused injected value $q'}]
        }, {
            code: 'angular.module("").factory("", function($http, $q) {});',
            errors: [
                {message: 'Unused injected value $http'},
                {message: 'Unused injected value $q'}
            ]
        }, {
            code: 'angular.module("").factory("", function($http, $q) {return $q.resolve()});',
            errors: [
                {message: 'Unused injected value $http'}
            ]
        }, {
            code: 'angular.module("").factory("", ["$http", "$q", function($http, $q) {return $q.resolve()}]);',
            errors: [
                {message: 'Unused injected value $http'}
            ]
        },
        // filter
        {
            code: 'angular.module("").filter("", function($q) {});',
            errors: [{message: 'Unused injected value $q'}]
        }, {
            code: 'angular.module("").filter("", function filter($q) {});',
            errors: [{message: 'Unused injected value $q'}]
        }, {
            code: 'angular.module("").filter("", ["q", function($q) {}]);',
            errors: [{message: 'Unused injected value $q'}]
        }, {
            code: 'var app = angular.module(""); app.filter("", function($q) {});',
            errors: [{message: 'Unused injected value $q'}]
        }, {
            code: 'angular.module("").filter("", fn); function fn($q) {}',
            errors: [{message: 'Unused injected value $q'}]
        },
        // provider
        {
            code: 'angular.module("").provider("", function($httpProvider) {});',
            errors: [{message: 'Unused injected value $httpProvider'}]
        }, {
            code: 'angular.module("").provider("", function provider($httpProvider) {});',
            errors: [{message: 'Unused injected value $httpProvider'}]
        }, {
            code: 'angular.module("").provider("", ["q", function($q) {}]);',
            errors: [{message: 'Unused injected value $q'}]
        }, {
            code: 'var app = angular.module(""); app.provider("", function($q) {});',
            errors: [{message: 'Unused injected value $q'}]
        }, {
            code: 'angular.module("").provider("", fn); function fn($q) {}',
            errors: [{message: 'Unused injected value $q'}]
        },
        // service
        {
            code: 'angular.module("").service("", function($q) {});',
            errors: [{message: 'Unused injected value $q'}]
        }, {
            code: 'angular.module("").service("", function service($q) {});',
            errors: [{message: 'Unused injected value $q'}]
        }, {
            code: 'angular.module("").service("", ["q", function($q) {}]);',
            errors: [{message: 'Unused injected value $q'}]
        }, {
            code: 'var app = angular.module(""); app.service("", function($q) {});',
            errors: [{message: 'Unused injected value $q'}]
        }, {
            code: 'angular.module("").service("", fn); function fn($q) {}',
            errors: [{message: 'Unused injected value $q'}]
        },
        // config
        {
            code: 'angular.module("").config(function($httpProvider) {})',
            errors: [{message: 'Unused injected value $httpProvider'}]
        }, {
            code: 'angular.module("").config(function config($httpProvider) {})',
            errors: [{message: 'Unused injected value $httpProvider'}]
        }, {
            code: 'angular.module("").config(["q", function($q) {}]);',
            errors: [{message: 'Unused injected value $q'}]
        }, {
            code: 'var app = angular.module(""); app.config(function($q) {});',
            errors: [{message: 'Unused injected value $q'}]
        }, {
            code: 'angular.module("").config(fn); function fn($q) {}',
            errors: [{message: 'Unused injected value $q'}]
        },
        // run
        {
            code: 'angular.module("").run(function($q) {});',
            errors: [{message: 'Unused injected value $q'}]
        }, {
            code: 'angular.module("").run(function run($q) {});',
            errors: [{message: 'Unused injected value $q'}]
        }, {
            code: 'angular.module("").run(["q", function($q) {}]);',
            errors: [{message: 'Unused injected value $q'}]
        }, {
            code: 'var app = angular.module(""); app.run(function($q) {});',
            errors: [{message: 'Unused injected value $q'}]
        }, {
            code: 'angular.module("").run(fn); function fn($q) {}',
            errors: [{message: 'Unused injected value $q'}]
        },
        // inject
        {
            code: 'inject(function($q) {});',
            errors: [{message: 'Unused injected value $q'}]
        }, {
            code: 'inject(function inject($q) {});',
            errors: [{message: 'Unused injected value $q'}]
        }, {
            code: 'inject(["q", function($q) {}]);',
            errors: [{message: 'Unused injected value $q'}]
        },
        // provider $get
        {
            code: 'angular.module("").provider("", function() {this.$get = function($q) {};});',
            errors: [{message: 'Unused injected value $q'}]
        }, {
            code: 'angular.module("").provider("", function() {this.$get = ["q", function($q) {}];});',
            errors: [{message: 'Unused injected value $q'}]
        },
        // examples from issue #287
        {
            code: 'angular.module("myapp").filter("myfilter", [ "$translate", "$filter", function ($translate, $filter) { return function (value) { return $filter(value, 4) * 100; } } ]);',
            errors: [{message: 'Unused injected value $translate'}]
        }
    ]
});
