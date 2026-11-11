<!-- WARNING: Generated documentation. Edit docs and examples in the rule and examples file ('rules/module-dependency-limit.js', 'examples/module-dependency-limit.js'). -->

# module-dependency-limit - limit the number of module dependencies

The number of dependencies of an AngularJS module declaration (`angular.module('name', [...])`) should be limited.
It may be used to enforce architectural decisions when a module grows.
The dependencies can be a literal array or a variable initialized with a literal array.
Variables which are reassigned are ignored, as their final value cannot be known statically.

- The maximum number of module dependencies. (Default: 10)

**Rule based on Angular 1.x**

## Examples

The following patterns are **not** considered problems with default config;

    /*eslint angular/module-dependency-limit: 2*/

    // valid
    angular.module('myModule', ['ngAnimate', 'ngRoute', 'ui.router']);

The following patterns are considered problems when configured `2`:

    /*eslint angular/module-dependency-limit: [2,2]*/

    // invalid
    angular.module('myModule', ['ngAnimate', 'ngRoute', 'ui.router']); // error: Too many module dependencies (3). Maximum allowed is 2.

    // invalid
    var dependencies = ['ngAnimate', 'ngRoute', 'ui.router'];
    angular.module('myModule', dependencies); // error: Too many module dependencies (3). Maximum allowed is 2.

The following patterns are **not** considered problems when configured `2`:

    /*eslint angular/module-dependency-limit: [2,2]*/

    // valid
    angular.module('myModule', ['ngAnimate', 'ngRoute']);

## Version

This rule was introduced in eslint-plugin-angular 5.2.0

## Links

* [Rule source](/rules/module-dependency-limit.js)
* [Example source](/examples/module-dependency-limit.js)
