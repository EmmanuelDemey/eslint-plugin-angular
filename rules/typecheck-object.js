/**
 * use `angular.isObject` instead of `typeof` comparisons
 *
 * You should use the angular.isObject method instead of the default JavaScript implementation (typeof {} === "[object Object]").
 *
 * @version 0.1.0
 * @category angularWrapper
 * @sinceAngularVersion 1.x
 */
'use strict';

var utils = require('./utils/utils');

module.exports = {
    meta: {
        docs: {
            url: 'https://github.com/Gillespie59/eslint-plugin-angular/blob/master/docs/rules/typecheck-object.md'
        },
        schema: []
    },
    create: function(context) {
        function recordError(node, origin) {
            if (node.type === 'Literal' && (node.value === 'object' || node.value === '[object Object]')) {
                context.report(origin, 'You should use the angular.isObject method', {});
            }
        }

        return {
            BinaryExpression: function(node) {
                if (node.operator === '===' || node.operator === '!==') {
                    if (utils.isTypeCheckOperand(node.left, context)) {
                        recordError(node.right, node);
                    } else if (utils.isTypeCheckOperand(node.right, context)) {
                        recordError(node.left, node);
                    }
                }
            }
        };
    }
};
