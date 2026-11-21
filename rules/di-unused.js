/**
 * disallow unused DI parameters
 *
 * Unused dependencies should not be injected.
 * Class constructors are checked too, including TypeScript `private` parameter properties
 * (`constructor(private $http)`) never read through `this` in the class.
 *
 * @version 0.8.0
 * @category bestPractice
 * @sinceAngularVersion 1.x
 */
'use strict';

var angularRule = require('./utils/angular-rule');
var utils = require('./utils/utils');


module.exports = {
    meta: {
        docs: {
            url: 'https://github.com/Gillespie59/eslint-plugin-angular/blob/master/docs/rules/di-unused.md'
        },
        schema: []
    },
    create: angularRule(function(context) {
        // Keeps track of visited scopes in the collectAngularScopes function to prevent infinite recursion on circular references.
        var visitedScopes = [];

        // This collects the variable scopes for the injectable functions which have been collected.
        function collectAngularScopes(scope) {
            if (visitedScopes.indexOf(scope) === -1) {
                visitedScopes.push(scope);
                scope.childScopes.forEach(function(child) {
                    collectAngularScopes(child);
                });
            }
        }

        // Resolve the injectable registered with an Angular call when it is a class.
        function findInjectedClass(callee) {
            var callExpression = callee && callee.parent;
            if (!callExpression || callExpression.type !== 'CallExpression') {
                return;
            }
            var name = callee.property && callee.property.name;
            var node = callExpression.arguments[name === 'run' || name === 'config' ? 0 : 1];
            if (node && node.type === 'ArrayExpression') {
                node = node.elements[node.elements.length - 1];
            }
            if (!node) {
                return;
            }
            if (node.type === 'ClassExpression' || node.type === 'ClassDeclaration') {
                return node;
            }
            if (node.type !== 'Identifier') {
                return;
            }
            var variable = utils.findVariable(node, context);
            var def = variable && variable.defs.find(function(definition) {
                return definition.node.type === 'ClassDeclaration';
            });
            return def && def.node;
        }

        function findConstructor(classNode) {
            var method = classNode.body.body.find(function(member) {
                return member.type === 'MethodDefinition' && member.kind === 'constructor';
            });
            return method && method.value;
        }

        function getPropertyName(memberExpression) {
            if (!memberExpression.computed && memberExpression.property.type === 'Identifier') {
                return memberExpression.property.name;
            }
            if (memberExpression.computed && memberExpression.property.type === 'Literal') {
                return String(memberExpression.property.value);
            }
        }

        // Whether `this.<name>` is read somewhere in the class body.
        function isPropertyReadInClass(classNode, name) {
            var visitorKeys = context.sourceCode.visitorKeys;
            var found = false;

            function isRead(node) {
                var parent = node.parent;
                return !(parent.type === 'AssignmentExpression' && parent.left === node && parent.operator === '=');
            }

            function visit(node) {
                if (found || !node || typeof node.type !== 'string') {
                    return;
                }
                if (node.type === 'MemberExpression' && node.object.type === 'ThisExpression' && getPropertyName(node) === name && isRead(node)) {
                    found = true;
                    return;
                }
                if (node.type === 'VariableDeclarator' && node.init && node.init.type === 'ThisExpression' && node.id.type === 'ObjectPattern') {
                    found = node.id.properties.some(function(property) {
                        return property.type === 'Property' && !property.computed && property.key.name === name;
                    });
                    if (found) {
                        return;
                    }
                }
                (visitorKeys[node.type] || []).forEach(function(key) {
                    var child = node[key];
                    if (Array.isArray(child)) {
                        child.forEach(visit);
                    } else {
                        visit(child);
                    }
                });
            }

            visit(classNode.body);
            return found;
        }

        // Unwrap TypeScript parameter properties (`constructor(private $http)`).
        function getParameterIdentifier(param) {
            var node = param.type === 'TSParameterProperty' ? param.parameter : param;
            if (node.type === 'AssignmentPattern') {
                node = node.left;
            }
            return node;
        }

        function reportUnusedVariables(callee, fn) {
            var classNode;
            if (!fn) {
                classNode = findInjectedClass(callee);
                fn = classNode && findConstructor(classNode);
            }
            if (!fn) {
                return;
            }
            var paramsByIdentifier = new Map(fn.params.map(function(param) {
                return [getParameterIdentifier(param), param];
            }));
            visitedScopes.some(function(scope) {
                if (scope.block !== fn) {
                    return;
                }

                if (scope.type === 'function-expression-name') {
                    return;
                }

                scope.variables.forEach(function(variable) {
                    if (variable.name === 'arguments') {
                        return;
                    }
                    var param = paramsByIdentifier.get(variable.identifiers[0]);
                    if (!param) {
                        return;
                    }
                    if (variable.references.length > 0) {
                        return;
                    }
                    if (param.type === 'TSParameterProperty') {
                        if (param.accessibility !== 'private' || isPropertyReadInClass(classNode, variable.name)) {
                            return;
                        }
                    }
                    context.report(fn, 'Unused injected value {{name}}', variable);
                });
                return true;
            });
        }

        return {
            'angular?animation': reportUnusedVariables,
            'angular?config': reportUnusedVariables,
            'angular?controller': reportUnusedVariables,
            'angular?factory': reportUnusedVariables,
            'angular?filter': reportUnusedVariables,
            'angular?inject': reportUnusedVariables,
            'angular?run': reportUnusedVariables,
            'angular?service': reportUnusedVariables,
            'angular?provider': function(callee, providerFn, $get) {
                reportUnusedVariables(null, providerFn);
                reportUnusedVariables(null, $get);
            },
            'angular?directive': function(callee, directiveFn, controllerFn) {
                reportUnusedVariables(callee, directiveFn);
                reportUnusedVariables(callee, controllerFn);
            },

            'Program:exit': function(node) {
                var globalScope = context.sourceCode.getScope(node);
                collectAngularScopes(globalScope);
            }
        };
    })
};
