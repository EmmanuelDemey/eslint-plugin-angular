// example - valid: true
angular.module('myModule').factory('myService', function($http, $location, $q, myService, someService) {
    // ...
});

// example - valid: true
angular.module('myModule').component('myComponent', {
    controller: function($http, $q) {
        // ...
    }
});

// example - valid: false, errorMessage: "Too many injected dependencies (6). Maximum allowed is 5."
angular.module('myModule').controller('SomeController', function($http, $location, $q, $scope, myService, someService) {
    // ...
});

// example - valid: true, options: [2]
angular.module('myModule').factory('myService', ['$http', '$q', function($http, $q) {
    // ...
}]);

// example - valid: false, options: [2], errorMessage: "Too many injected dependencies (3). Maximum allowed is 2."
angular.module('myModule').factory('myService', ['$http', '$q', 'myService', function($http, $q, myService) {
    // ...
}]);
