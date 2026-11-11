// example - valid: true
angular.module('myModule', ['ngAnimate', 'ngRoute', 'ui.router']);

// example - valid: true, options: [2]
angular.module('myModule', ['ngAnimate', 'ngRoute']);

// example - valid: false, options: [2], errorMessage: "Too many module dependencies (3). Maximum allowed is 2."
angular.module('myModule', ['ngAnimate', 'ngRoute', 'ui.router']);

// example - valid: false, options: [2], errorMessage: "Too many module dependencies (3). Maximum allowed is 2."
var dependencies = ['ngAnimate', 'ngRoute', 'ui.router'];
angular.module('myModule', dependencies);
