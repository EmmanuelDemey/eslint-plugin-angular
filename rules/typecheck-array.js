/**
 * use `angular.isArray` instead of `typeof` comparisons
 *
 * You should use the angular.isArray method instead of the default JavaScript implementation (typeof [] === "[object Array]").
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
            url: 'https://github.com/Gillespie59/eslint-plugin-angular/blob/master/docs/rules/typecheck-array.md'
        },
        schema: []
    },
    create: function(context) {
        function recordError(node, origin) {
            if (node.type === 'Literal' && node.value === '[object Array]') {
                context.report(origin, 'You should use the angular.isArray method', {});
            }
        }

        return {
            MemberExpression: function(node) {
                if (node.object.name === 'Array' && node.property.name === 'isArray') {
                    context.report(node, 'You should use the angular.isArray method', {});
                }
            },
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
