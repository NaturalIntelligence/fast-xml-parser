"use strict";

import { XMLParser, XMLValidator } from "../src/fxp.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from 'url';
import { dirname } from 'path';

// Get the file URL of the current module
const __filename = fileURLToPath(import.meta.url);

// Derive the directory name
const __dirname = dirname(__filename);

describe("XMLParser CDATA", function () {
    it("should parse multiline tag value when tags without spaces", function () {
        const xmlData = `<root><person>lastname
firstname
patronymic</person></root>`;


        const options = {
            ignoreAttributes: false
        };
        const parser = new XMLParser(options);
        let result = parser.parse(xmlData);

        const expected = {
            "root": {
                "person": "lastname\nfirstname\npatronymic"
            }
        };

        expect(result).toEqual(expected);

        result = XMLValidator.validate(xmlData);
        expect(result).toBe(true);
    });
    it("should parse tag having CDATA", function () {
        const xmlData = `
<any_name>
    <person>
        <phone>+122233344550</phone>
        <name><![CDATA[<some>Jack</some>]]><![CDATA[Jack]]></name>
        <name><![CDATA[<some>Mohan</some>]]></name>
        <blank><![CDATA[]]></blank>
        <regx><![CDATA[^[ ].*$]]></regx>
        <phone>+122233344551</phone>
    </person>
</any_name>`;
        const expected = {
            "any_name": {
                "person": {
                    "phone": [
                        122233344550,
                        122233344551
                    ],
                    "name": [
                        `<some>Jack</some>Jack`,
                        `<some>Mohan</some>`
                    ],
                    "blank": "",
                    "regx": "^[ ].*$"
                }
            }
        };

        const options = {
            ignoreAttributes: false
        };
        const parser = new XMLParser(options);
        let result = parser.parse(xmlData);

        //console.log(JSON.stringify(result,null,4));

        expect(result).toEqual(expected);

        result = XMLValidator.validate(xmlData);
        expect(result).toBe(true);
    });

    it("should parse tag having CDATA 2", function () {
        const xmlData = `\
<sql-queries>
    <sql-query id='testquery'><![CDATA[select * from search_urls]]></sql-query>
    <sql-query id='searchinfo'><![CDATA[select * from search_urls where search_urls=?]]></sql-query>
    <sql-query id='searchurls'><![CDATA[select search_url from search_urls ]]></sql-query>
</sql-queries>`;
        const expected = {
            "sql-queries": {
                "sql-query": [
                    {
                        "@_id": "testquery",
                        "#text": "select * from search_urls"
                    }, {
                        "@_id": "searchinfo",
                        "#text": "select * from search_urls where search_urls=?"
                    }, {
                        "@_id": "searchurls",
                        "#text": "select search_url from search_urls "
                    }
                ]
            }
        };

        const options = {
            ignoreAttributes: false
        };
        const parser = new XMLParser(options);
        let result = parser.parse(xmlData);

        // console.log(JSON.stringify(result,null,4));
        expect(result).toEqual(expected);

        result = XMLValidator.validate(xmlData);

        expect(result).toBe(true);
    });

    it("should parse tag having whitespaces before / after CDATA", function () {
        const xmlData = `\
<xml>
    <a>text</a>
    <b>\n       text    \n</b>
    <c>     <![CDATA[text]]>    </c>
    <d><![CDATA[text]]></d>
</xml>`;
        const expected = {
            "xml": {
                "a": "text",
                "b": "text",
                "c": "text",
                "d": "text"
            }
        };

        const options = {
            ignoreAttributes: false
        };
        const parser = new XMLParser(options);
        let result = parser.parse(xmlData);

        //console.log(JSON.stringify(result,null,4));
        expect(result).toEqual(expected);

        result = XMLValidator.validate(xmlData);
        expect(result).toBe(true);
    });

    it("should ignore comment", function () {
        const xmlData = `<rootNode><!-- <tag> - - --><tag>1</tag><tag>val</tag></rootNode>`;

        const expected = {
            "rootNode": {
                "tag": [1, "val"]
            }
        };

        const options = {
            ignoreAttributes: false
        };
        const parser = new XMLParser(options);
        let result = parser.parse(xmlData);

        expect(result).toEqual(expected);

        result = XMLValidator.validate(xmlData);
        expect(result).toBe(true);
    });

    it("should ignore multiline comments", function () {
        const xmlData = "<rootNode><!-- <tag> - - \n--><tag>1</tag><tag>val</tag></rootNode>";

        const expected = {
            "rootNode": {
                "tag": [1, "val"]
            }
        };

        const options = {
            ignoreAttributes: false
        };
        const parser = new XMLParser(options);
        let result = parser.parse(xmlData);

        expect(result).toEqual(expected);

        result = XMLValidator.validate(xmlData);
        expect(result).toBe(true);
    });

    it("should parse tag having text before / after CDATA", function () {
        const xmlData = `\
<xml>
    <a>text</a>
    <b>\n       text    \n</b>
    <c>     <![CDATA[text]]>after    </c>
    <d>before<![CDATA[text]]>   after  t</d>
</xml>`;
        const expected = {
            "xml": {
                "a": "text",
                "b": "text",
                "c": "textafter",
                "d": "beforetextafter  t"
            }
        };

        const options = {
            ignoreAttributes: false
        };
        const parser = new XMLParser(options);
        let result = parser.parse(xmlData);

        //console.log(JSON.stringify(result,null,4));
        expect(result).toEqual(expected);
    });

    it("should not parse tag value if having CDATA", function () {
        const xmlData = `\
<xml>
    <a>text</a>
    <b>\n       text    \n</b>
    <c>     <![CDATA[text]]>after    </c>
    <d>23<![CDATA[]]>   24</d>
</xml>`;
        const expected = {
            "xml": {
                "a": "text",
                "b": "text",
                "c": "textafter",
                "d": "2324"
            }
        };


        const options = {
            ignoreAttributes: false
        };
        const parser = new XMLParser(options);
        let result = parser.parse(xmlData);

        // console.log(JSON.stringify(result,null,4));
        expect(result).toEqual(expected);
    });

    it("should parse CDATA as separate tag", function () {
        const xmlData = `\
<xml>
    <a><![CDATA[text]]></a>
    <b>\n       text    \n</b>
    <c>     <![CDATA[text]]>after    </c>
    <d>23<![CDATA[]]>   24</d>
</xml>`;
        const expected = {
            "xml": {
                "a": {
                    "__cdata": "text"
                },
                "b": "text",
                "c": {
                    "#text": "after",
                    "__cdata": "text"
                },
                "d": {
                    "#text": "2324",
                    "__cdata": ""
                }
            }
        };

        const options = {
            ignoreAttributes: false,
            cdataPropName: "__cdata"
        };
        const parser = new XMLParser(options);
        let result = parser.parse(xmlData);

        // console.log(JSON.stringify(result,null,4));
        expect(result).toEqual(expected);
    });

    it("should parse CDATA as separate tag without preserving cdata position", function () {
        const xmlData = `\
<xml>
    <a><![CDATA[text]]></a>
    <b>\n       text    \n</b>
    <c>     <![CDATA[text]]>after    </c>
    <d>23<![CDATA[]]>   24</d>
</xml>`;
        const expected = {
            "xml": {
                "a": {
                    "__cdata": "text"
                },
                "b": "text",
                "c": {
                    "#text": "after",
                    "__cdata": "text"
                },
                "d": {
                    "#text": "2324",
                    "__cdata": ""
                }
            }
        };

        const options = {
            ignoreAttributes: false,
            cdataPropName: "__cdata"
        };
        const parser = new XMLParser(options);
        let result = parser.parse(xmlData);

        //console.log(JSON.stringify(result,null,4));
        expect(result).toEqual(expected);
    });

    it("should validate XML with repeated multiline CDATA and comments", function () {

        const fileNamePath = path.join(__dirname, "assets/mixed.xml");
        const xmlData = fs.readFileSync(fileNamePath).toString();

        const expected = {
            "?xml": {
                "@_version": "1.0",
                "@_standalone": "yes"
            },
            "ns:root": {
                "ptag": [
                    {
                        "nestedtag": "nesteddata",
                        "@_attr": "val",
                        "@_boolean": true,
                        "#text": "some dataafter"
                    },
                    "before text\n        <nestedtag>\n            nested cdata 1<!--single line comment-->\n        </nestedtag>\n    middle\n        <nestedtag>\n            nested cdata 2<!--multi line\n             comment-->\n        </nestedtag>\n    after\n        <nestedtag>\n            nested cdata 3\n        </nestedtag>\n    end"
                ],
                "@_xmlns:soap": "http://schemas.xmlsoap.org/soap/envelope/"
            }
        };

        const options = {
            ignoreAttributes: false,
            allowBooleanAttributes: true
        };
        const parser = new XMLParser(options);
        let result = parser.parse(xmlData);

        // console.log(JSON.stringify(result,null,4));
        expect(result).toEqual(expected);
    });

    it("should parse CDATA with 0", function () {
        const xmlData = `<a> <![CDATA[0]]> </a>`;

        const expected = { a: { '##cdata': '0' } };

        const options = {
            cdataPropName: "##cdata",
            // preserveOrder: true
        };

        const parser = new XMLParser(options);
        let result = parser.parse(xmlData);

        // console.log(JSON.stringify(result,null,4));
        expect(result).toEqual(expected);
    });

    it("should not process entities in CDATA", function () {
        const xmlData = `<xml><![CDATA[&lt;text&gt;]]></xml>`;

        const expected = { xml: '&lt;text&gt;' };

        const options = {
            ignoreAttributes: false,
        };

        const parser = new XMLParser(options);
        let result = parser.parse(xmlData);

        // console.log(JSON.stringify(result,null,4));
        expect(result).toEqual(expected);
    });

    it("should error for a '<![' construct that is not a CDATA section", function () {
        const parser = new XMLParser();

        // the first 4 characters of the value used to be dropped
        expect(() => parser.parse(`<r><![X[0123456789]]></r>`))
            .toThrowError("Invalid CDATA section.");
        // '<![' followed by less than 9 characters used to read ']]>' back as the value
        expect(() => parser.parse(`<r><![x]]></r>`))
            .toThrowError("Invalid CDATA section.");
        expect(() => parser.parse(`<r><![[payload]]></r>`))
            .toThrowError("Invalid CDATA section.");
        // CDATA is case sensitive
        expect(() => parser.parse(`<r><![cdata[secret]]></r>`))
            .toThrowError("Invalid CDATA section.");
    });

    it("should not let a '<![' construct hide the closing tag of a stop node", function () {
        const parser = new XMLParser({ stopNodes: ["*.pre"] });

        const result = parser.parse(`<r><pre>a<![X[</pre>]]></pre></r>`);

        expect(result.r.pre).toEqual("a<![X[");
    });
});
