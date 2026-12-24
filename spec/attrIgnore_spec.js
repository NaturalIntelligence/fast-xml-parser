"use strict";

import { XMLParser, XMLValidator } from "../src/fxp.js";

const xmlData = `
<tag
    ns:attr1="a1-value"
    ns:attr2="a2-value"
    ns2:attr3="a3-value"
    ns2:attr4="a4-value">
        value
</tag>`;

const jsonData = {
    tag: {
        '$ns:attr1': 'a1-value',
        '$ns:attr2': 'a2-value',
        '$ns2:attr3': 'a3-value',
        '$ns2:attr4': 'a4-value',
        tag2: {
            '$ns:attr1': 'a1-value',
            '$ns:attr2': 'a2-value',
            '$ns2:attr3': 'a3-value',
            '$ns2:attr4': 'a4-value',
        }
    }
}

describe("XMLParser ignoreAttributes", function () {

    it('must ignore parsing attributes by array of strings', () => {

        const options = {
            attributeNamePrefix: "$",
            ignoreAttributes: ['ns:attr1', 'ns:attr2'],
            parseAttributeValue: true
        };
        const parser = new XMLParser(options);
        expect(parser.parse(xmlData)).toEqual({
            tag: {
                '#text': 'value',
                '$ns2:attr3': 'a3-value',
                '$ns2:attr4': 'a4-value',
            },
        })

        expect(XMLValidator.validate(xmlData)).toBe(true);
    })

    it('must ignore parsing attributes by array of RegExp', () => {

        const options = {
            attributeNamePrefix: "$",
            ignoreAttributes: [/^ns2:/],
            parseAttributeValue: true
        };
        const parser = new XMLParser(options);
        expect(parser.parse(xmlData)).toEqual({
            tag: {
                '#text': 'value',
                '$ns:attr1': 'a1-value',
                '$ns:attr2': 'a2-value',
            },
        })

        expect(XMLValidator.validate(xmlData)).toBe(true);
    })

    it('must ignore parsing attributes by array of global RegExp', () => {

        const options = {
            attributeNamePrefix: "$",
            ignoreAttributes: [/^ns2:/g],
            parseAttributeValue: true
        };
        const parser = new XMLParser(options);
        expect(parser.parse(xmlData)).toEqual({
            tag: {
                '#text': 'value',
                '$ns:attr1': 'a1-value',
                '$ns:attr2': 'a2-value',
            },
        })

        //a match in one document must not shift where the next match starts
        const singleAttr = `<tag ns2:attr3="a3-value">value</tag>`;
        expect(parser.parse(singleAttr)).toEqual({ tag: 'value' })
        expect(parser.parse(singleAttr)).toEqual({ tag: 'value' })
    })

    it('must ignore parsing attributes via callback fn', () => {
        const xmlData = `
        <tag
            ns:attr1="a1-value"
            ns:attr2="a2-value"
            ns2:attr3="a3-value"
            ns2:attr4="a4-value">
            <tag2
                ns:attr1="a1-value"
                ns:attr2="a2-value"
                ns2:attr3="a3-value"
                ns2:attr4="a4-value">
                value
            </tag2>
        </tag>`;

        const options = {
            attributeNamePrefix: "$",
            ignoreAttributes: (aName, jPath) => {
                // console.log(aName, jPath);
                return aName.startsWith('ns:') || jPath === 'tag.tag2'
            },
            parseAttributeValue: true
        };
        const parser = new XMLParser(options);
        const result = parser.parse(xmlData);
        expect(result).toEqual({
            tag: {
                '$ns2:attr3': 'a3-value',
                '$ns2:attr4': 'a4-value',
                tag2: 'value',
            },
        })

        // console.log(JSON.stringify(result, null, 4));
        expect(XMLValidator.validate(xmlData)).toBe(true);
    })
})