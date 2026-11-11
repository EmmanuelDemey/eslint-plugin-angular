<!-- WARNING: Generated documentation. Edit docs and examples in the rule and examples file ('rules/di-limit.js', 'examples/di-limit.js'). -->

# di-limit - limit the number of injected dependencies

The number of dependencies injected into an AngularJS component (controller, service, factory, directive, filter,
animation, provider and its `$get`, `config`, `run`, component controller and angular-mocks `inject`) should be limited.
Unlike the built-in `max-params` rule, only functions handled by the AngularJS dependency injection are checked,
so a distinct limit can be set for DI functions and for regular functions.

- The maximum number of injected dependencies. (Default: 5)

**Rule based on Angular 1.x**

## Examples

The following patterns are considered problems with default config;

    /*eslint angular/di-limit: 2*/

    // invalid
    angular.module('myModule').controller('SomeController', function($http, $location, $q, $scope, myService, someService) {
        // ...
    }); // error: Too many injected dependencies (6). Maximum allowed is 5.

The following patterns are **not** considered problems with default config;

    /*eslint angular/di-limit: 2*/

    // valid
    angular.module('myModule').factory('myService', function($http, $location, $q, myService, someService) {
        // ...
    });

    // valid
    angular.module('myModule').component('myComponent', {
        controller: function($http, $q) {
            // ...
        }
    });

The following patterns are considered problems when configured `2`:

    /*eslint angular/di-limit: [2,2]*/

    // invalid
    angular.module('myModule').factory('myService', ['$http', '$q', 'myService', function($http, $q, myService) {
        // ...
    }]); // error: Too many injected dependencies (3). Maximum allowed is 2.

The following patterns are **not** considered problems when configured `2`:

    /*eslint angular/di-limit: [2,2]*/

    // valid
    angular.module('myModule').factory('myService', ['$http', '$q', function($http, $q) {
        // ...
    }]);

## Version

This rule was introduced in eslint-plugin-angular 5.2.0

## Links

* [Rule source](/rules/di-limit.js)
* [Example source](/examples/di-limit.js)
