'use strict';

var Comments = require('parse-comments');

var STYLEGUIDE_REFERENCE_REGEX = /^\{([^}]+)\}\s+`([^`]+)`\s*([\s\S]*)$/;

/**
 * Parse the main (first) block comment of a rule source file.
 *
 * @param {String} source rule source code
 * @return {Object} lead, description, styleguideReferences and custom tags (version, category, ...)
 */
module.exports = function parseRuleComment(source) {
    var parser = new Comments();
    // accept `/*` comments too: some rules do not start their doc comment with `/**`
    var comments = parser.extract(source.toString(), {isValid: function() {
        return true;
    }}, function(comment) {
        return comment;
    });
    var token = parser.tokenize(comments[0].value);

    var paragraphs = _splitParagraphs(token.description);
    var lead = paragraphs.length > 1 ? paragraphs.shift().split('\n').join(' ') : '';

    var result = {
        lead: lead,
        description: paragraphs.join('\n\n'),
        styleguideReferences: []
    };

    token.tags.forEach(function(tag) {
        // free text written after a blank line belongs to no tag
        var value = tag.value.split(/\n\s*\n/)[0].split('\n').join(' ').trim();
        if (tag.key === 'styleguideReference') {
            var match = value.match(STYLEGUIDE_REFERENCE_REGEX);
            result.styleguideReferences.push({type: match[1], name: match[2], description: match[3]});
        } else {
            result[tag.key] = value;
        }
    });

    return result;
};

function _splitParagraphs(text) {
    return text.split(/\n\s*\n/).filter(function(paragraph) {
        return paragraph.trim() !== '' && !/^#/.test(paragraph);
    });
}
