'use strict';

// ------------------------------------------------------------------------------
// Requirements
// ------------------------------------------------------------------------------

var rule = require('../rules/no-services');
var RuleTester = require('eslint').RuleTester;
var commonFalsePositives = require('./utils/commonFalsePositives');

// ------------------------------------------------------------------------------
// Tests
// ------------------------------------------------------------------------------

var eslintTester = new RuleTester();

var angularObjectList = ['controller', 'filter', 'directive'];
var defaultBadService = ['$http', '$resource', 'Restangular', '$q', '$filter'];
var defaultBadServiceExcaped = [/\$http/, /\$resource/, 'Restangular', /\$q/, /\$filter/];
var mapAngularObjectToBarServices = {
    controller: defaultBadServiceExcaped,
    filter: defaultBadServiceExcaped,
    directive: defaultBadServiceExcaped
};
var valid = [];
var invalid = [];

angularObjectList.forEach(function(object) {
    valid.push({
        code: 'app.' + object + '("name", function(Service1) {});',
        options: [defaultBadService]
    }, {
        code: 'app.' + object + '("name", ["Service1", function(Service1) {}]);',
        options: [defaultBadService]
    }, {
        code: '"use strict";app.' + object + '("name", ["Service1", function(Service1) {}]);',
        options: [defaultBadService]
    });

    defaultBadService.forEach(function(badService) {
        invalid.push({
            code: 'app.' + object + '("name", function(' + badService + ') {});',
            options: [defaultBadServiceExcaped],
            errors: [{message: 'REST API calls should be implemented in a specific service (' + badService + ' in ' + object + ')'}]
        }, {
            code: 'app.' + object + '("name", ["' + badService + '", function(' + badService + ') {}]);',
            options: [defaultBadServiceExcaped],
            errors: [{message: 'REST API calls should be implemented in a specific service (' + badService + ' in ' + object + ')'}]
        });
    });
});

angularObjectList.forEach(function(object) {
    valid.push({
        code: 'app.' + object + '("name", function(Service1) {});',
        options: [defaultBadService, [object]]
    }, {
        code: 'app.' + object + '("name", ["Service1", function(Service1) {}]);',
        options: [defaultBadService, [object]]
    });

    defaultBadService.forEach(function(badService) {
        invalid.push({
            code: 'app.' + object + '("name", function(' + badService + ') {});',
            options: [defaultBadServiceExcaped, [object]],
            errors: [{message: 'REST API calls should be implemented in a specific service (' + badService + ' in ' + object + ')'}]
        }, {
            code: 'app.' + object + '("name", ["' + badService + '", function(' + badService + ') {}]);',
            options: [defaultBadServiceExcaped, [object]],
            errors: [{message: 'REST API calls should be implemented in a specific service (' + badService + ' in ' + object + ')'}]
        });
    });
});

angularObjectList.forEach(function(object) {
    valid.push({
        code: 'app.' + object + '("name", function(Service1) {});',
        options: [mapAngularObjectToBarServices]
    }, {
        code: 'app.' + object + '("name", ["Service1", function(Service1) {}]);',
        options: [mapAngularObjectToBarServices]
    });

    defaultBadService.forEach(function(badService) {
        invalid.push({
            code: 'app.' + object + '("name", function(' + badService + ') {});',
            options: [mapAngularObjectToBarServices],
            errors: [{message: 'REST API calls should be implemented in a specific service (' + badService + ' in ' + object + ')'}]
        }, {
            code: 'app.' + object + '("name", ["' + badService + '", function(' + badService + ') {}]);',
            options: [mapAngularObjectToBarServices],
            errors: [{message: 'REST API calls should be implemented in a specific service (' + badService + ' in ' + object + ')'}]
        });
    });
});

// Component controllers (issue #555)
valid.push({
    code: 'angular.module("m").component("dummy", {controller: function(Service1) {}, templateUrl: "a.html"});'
}, {
    code: 'angular.module("m").component("dummy", {templateUrl: "a.html"});'
}, {
    code: 'angular.module("m").component("dummy", {controller: function($http) {}});',
    options: [['http'], ['controller']]
});
invalid.push({
    code: 'angular.module("m").component("dummy", {controller: function($http) {}});',
    errors: [{message: 'REST API calls should be implemented in a specific service ($http in component)'}]
}, {
    code: 'angular.module("m").component("dummy", {controller: ["$http", function($http) {}]});',
    options: [['http']],
    errors: [{message: 'REST API calls should be implemented in a specific service ($http in component)'}]
}, {
    code: 'var DummyComponent = {controller: DummyController, templateUrl: "dummy.html"};' +
        'function DummyController($http) {}' +
        'DummyController.$inject = ["$http"];' +
        'angular.module("m").component("dummy", DummyComponent);',
    options: [['http', 'resource'], ['component']],
    errors: [{message: 'REST API calls should be implemented in a specific service ($http in component)'}]
}, {
    code: 'var DummyController = function($resource) {};' +
        'angular.module("m").component("dummy", {controller: DummyController});',
    options: [{component: ['resource']}],
    errors: [{message: 'REST API calls should be implemented in a specific service ($resource in component)'}]
});

// ------------------------------------------------------------------------------
// Tests
// ------------------------------------------------------------------------------

eslintTester.run('no-services', rule, {
    valid: valid.concat(commonFalsePositives),
    invalid: invalid
});
