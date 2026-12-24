"use strict";

import { XMLParser, XMLValidator } from "../src/fxp.js";

describe("XMLParser Attributes", function () {
    it("should parse attributes with valid names", function () {
        const xmlData = `<issue _ent-ity.23="Mjg2MzY2OTkyNA==" state="partial" version="1"></issue>`;
        const expected = {
            "issue": {
                "_ent-ity.23": "Mjg2MzY2OTkyNA==",
                "state": "partial",
                "version": 1
            }
        };
        const options = {
            attributeNamePrefix: "",
            ignoreAttributes: false,
            parseAttributeValue: true
        };
        const parser = new XMLParser(options);
        let result = parser.parse(xmlData);

        //console.log(JSON.stringify(result,null,4));
        expect(result).toEqual(expected);

        result = XMLValidator.validate(xmlData);
        expect(result).toBe(true);
    });

    it("should parse attributes with newline char", function () {
        const xmlData = `<element id="7" data="foo\nbar" bug="true"/>`;
        const expected = {
            "element": {
                "id": 7,
                "data": `foo\nbar`,
                "bug": true
            }
        };

        const options = {
            attributeNamePrefix: "",
            ignoreAttributes: false,
            parseAttributeValue: true
        };
        const parser = new XMLParser(options);
        let result = parser.parse(xmlData);

        // console.log(JSON.stringify(result,null,4));
        // expect(result).toEqual(expected);

        result = XMLValidator.validate(xmlData);
        expect(result).toBe(true);
    });

    it("should parse attributes separated by newline char", function () {
        const xmlData = `<element
id="7" data="foo bar" bug="true"/>`;
        const expected = {
            "element": {
                "id": 7,
                "data": "foo bar",
                "bug": true
            }
        };

        const options = {
            attributeNamePrefix: "",
            ignoreAttributes: false,
            parseAttributeValue: true
        };
        const parser = new XMLParser(options);
        let result = parser.parse(xmlData);

        //console.log(JSON.stringify(result,null,4));
        expect(result).toEqual(expected);

        result = XMLValidator.validate(xmlData);
        expect(result).toBe(true);
    });

    it("should parse Boolean Attributes", function () {
        const xmlData = `<element id="7" str="" data><selfclosing/><selfclosing /><selfclosingwith attr/></element>`;
        const expected = {
            "element": {
                "id": 7,
                "str": "",
                "data": true,
                "selfclosing": [
                    "",
                    ""
                ],
                "selfclosingwith": {
                    "attr": true
                }
            }
        };

        const options = {
            attributeNamePrefix: "",
            ignoreAttributes: false,
            parseAttributeValue: true,
            allowBooleanAttributes: true
        };
        const parser = new XMLParser(options);
        let result = parser.parse(xmlData);

        //console.log(JSON.stringify(result,null,4));
        expect(result).toEqual(expected);

        result = XMLValidator.validate(xmlData, {
            allowBooleanAttributes: true
        });
        expect(result).toBe(true);
    });

    it("should not remove xmlns when namespaces are not set to be ignored", function () {
        const xmlData = `<project xmlns="http://maven.apache.org/POM/4.0.0" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 http://maven.apache.org/xsd/maven-4.0.0.xsd"></project>`;
        const expected = {
            "project": {
                "xmlns": "http://maven.apache.org/POM/4.0.0",
                "xmlns:xsi": "http://www.w3.org/2001/XMLSchema-instance",
                "xsi:schemaLocation": "http://maven.apache.org/POM/4.0.0 http://maven.apache.org/xsd/maven-4.0.0.xsd"
            }
        };

        const options = {
            attributeNamePrefix: "",
            ignoreAttributes: false
        };
        const parser = new XMLParser(options);
        let result = parser.parse(xmlData);

        //console.log(JSON.stringify(result,null,4));
        expect(result).toEqual(expected);

        result = XMLValidator.validate(xmlData, {
            allowBooleanAttributes: true
        });
        expect(result).toBe(true);
    });

    it("should remove xmlns when namespaces are set to be ignored", function () {
        const xmlData = `<project xmlns="http://maven.apache.org/POM/4.0.0" xmlns:xsi-ns="http://www.w3.org/2001/XMLSchema-instance" xsi-ns:schemaLocation="http://maven.apache.org/POM/4.0.0 http://maven.apache.org/xsd/maven-4.0.0.xsd"></project>`;
        const expected = {
            "project": {
                //"xmlns": "http://maven.apache.org/POM/4.0.0",
                //"xmlns:xsi": "http://www.w3.org/2001/XMLSchema-instance",
                "schemaLocation": "http://maven.apache.org/POM/4.0.0 http://maven.apache.org/xsd/maven-4.0.0.xsd"
            }
        };

        const options = {
            attributeNamePrefix: "",
            ignoreAttributes: false,
            removeNSPrefix: true
        }
        const parser = new XMLParser(options);
        let result = parser.parse(xmlData);

        //console.log(JSON.stringify(result,null,4));
        expect(result).toEqual(expected);

        result = XMLValidator.validate(xmlData, {
            allowBooleanAttributes: true
        });
        expect(result).toBe(true);
    });

    it("should not parse attributes with name start with number", function () {
        const xmlData = `<issue 35entity="Mjg2MzY2OTkyNA==" ></issue>`;

        const expected = {
            "err": {
                "code": "InvalidAttr",
                "msg": "Attribute '35entity' is an invalid name.",
                "line": 1,
                "col": 8
            }
        };
        const result = XMLValidator.validate(xmlData);

        expect(result).toEqual(expected);
    });

    it("should not parse attributes with invalid char", function () {
        const xmlData = `<issue enti+ty="Mjg2MzY2OTkyNA=="></issue>`;
        const expected = {
            "err": {
                "code": "InvalidAttr",
                "msg": "Attribute 'enti+ty' is an invalid name.",
                "line": 1,
                "col": 8
            }
        };

        const result = XMLValidator.validate(xmlData);

        expect(result).toEqual(expected);
    });

    it("should not parse attributes in closing tag", function () {
        const xmlData = `<issue></issue invalid="true">`;
        const expected = {
            "err": {
                "code": "InvalidTag",
                "msg": "Closing tag 'issue' can't have attributes or invalid starting.",
                "line": 1,
                "col": 8
            }
        };
        const result = XMLValidator.validate(xmlData);

        expect(result).toEqual(expected);
    });

    it("should err for invalid attributes", function () {
        const xmlData = `<rootNode =''></rootNode>`;
        const expected = {
            "err": {
                "code": "InvalidAttr",
                "msg": "Attribute '''' has no space in starting.",
                "line": 1,
                "col": 12
            }
        };
        const result = XMLValidator.validate(xmlData);
        expect(result).toEqual(expected);
    });

    it("should validate xml with attributes", function () {
        const xmlData = `<rootNode attr="123"><tag></tag><tag>1</tag><tag>val</tag></rootNode>`;

        const result = XMLValidator.validate(xmlData);
        expect(result).toBe(true);
    });

    it("should validate xml attribute has '>' in value", function () {
        const xmlData = `<rootNode attr="123>234"><tag></tag><tag>1</tag><tag>val</tag></rootNode>`;

        const result = XMLValidator.validate(xmlData);
        expect(result).toBe(true);
    });

    it("should not validate xml with invalid attributes", function () {
        const xmlData = `<rootNode attr="123><tag></tag><tag>1</tag><tag>val</tag></rootNode>`;
        const expected = {
            "err": {
                "code": "InvalidAttr",
                "msg": "Attributes for 'rootNode' have open quote.",
                "line": 1,
                "col": 10
            }
        };
        const result = XMLValidator.validate(xmlData);
        expect(result).toEqual(expected);
    });

    it("should not validate xml with invalid attributes when duplicate attributes present", function () {
        const xmlData = `<rootNode  abc='123' abc="567" />`;
        const expected = {
            "err": {
                "code": "InvalidAttr",
                "msg": "Attribute 'abc' is repeated.",
                "line": 1,
                "col": 22
            }
        };
        const result = XMLValidator.validate(xmlData);
        //console.log(JSON.stringify(result,null,4));
        expect(result).toEqual(expected);
    });

    it("should not validate xml with invalid attributes when no space between 2 attributes", function () {
        const xmlData = `<rootNode  abc='123'bc='567' />`;
        const expected = {
            "err": {
                "code": "InvalidAttr",
                "msg": "Attribute 'bc' has no space in starting.",
                "line": 1,
                "col": 21
            }
        };
        const result = XMLValidator.validate(xmlData);
        expect(result).toEqual(expected);
    });

    it("should not validate a tag with attribute presents without value ", function () {
        const xmlData = `<rootNode ab cd='ef'></rootNode>`;
        const expected = {
            "err": {
                "code": "InvalidAttr",
                "msg": "boolean attribute 'ab' is not allowed.",
                "line": 1,
                "col": 11
            }
        };
        const result = XMLValidator.validate(xmlData);
        expect(result).toEqual(expected);
    });

    it("should not validate xml with invalid attributes presents without value", function () {
        const xmlData = `<rootNode  123 abc='123' bc='567' />`;
        const expected = {
            "err": {
                "code": "InvalidAttr",
                // "msg": "attribute 123 is an invalid name."
                "msg": "boolean attribute '123' is not allowed.",
                "line": 1,
                "col": 12
            }
        };
        const result = XMLValidator.validate(xmlData);
        //console.log(JSON.stringify(result,null,4));
        expect(result).toEqual(expected);
    });

    it("should validate xml with attributes having open quote in value", function () {
        const xmlData = "<rootNode  123 abc='1\"23' bc=\"56'7\" />";
        const expected = {
            "err": {
                "code": "InvalidAttr",
                // "msg": "attribute 123 is an invalid name."
                "msg": "boolean attribute '123' is not allowed.",
                "line": 1,
                "col": 12
            }
        };
        const result = XMLValidator.validate(xmlData);
        //console.log(JSON.stringify(result,null,4));
        expect(result).toEqual(expected);
    });

    it("should preserve order with attribute group", function () {
        const xmlData = "<rootNode  abc='23' />";
        const expected = [
            {
                "rootNode": [],
                ":@": {
                    "@_abc": "23"
                }
            }
        ]

        const options = {
            attributesGroupName: ':@',
            preserveOrder: true,
            ignoreAttributes: false,
        }
        const parser = new XMLParser(options);

        const result = parser.parse(xmlData);
        // console.log(JSON.stringify(result, null, 4));
        expect(result).toEqual(expected);
    });

    it("should remove space from tag expression but not from atttibute value", function () {
        const xmlData = "<rootNode\tabc='\t23' />";
        const expected = {
            "rootNode": {
                "@_abc": "23"
            }
        }

        const options = {
            ignoreAttributes: false,
        }
        const parser = new XMLParser(options);

        const result = parser.parse(xmlData);
        // console.log(JSON.stringify(result, null, 4));
        expect(result).toEqual(expected);
    });

    it("should allow very long tag expression", function () {
        const attributes = `a="b" `.repeat(1000000);
        const xmlData = `<rootNode ${attributes} />`;
        const expected = {
            "rootNode": {
                "@_a": "b"
            }
        }

        const options = {
            ignoreAttributes: false,
        }
        const parser = new XMLParser(options);

        const result = parser.parse(xmlData);
        // console.log(JSON.stringify(result, null, 4));
        expect(result).toEqual(expected);
    });

    it("should parse long quoted values containing the other quote, '>' and '/>'", function () {
        const path = "M0 0 L10 20 ".repeat(5000);
        const xmlData = `<svg>
    <path d="${path}" title='say "hi" /> ok' data-x="it's > 1	and	2"	empty="" />
    <g id='a' class="b"><use href="#a"/></g>
</svg>`;
        const expected = {
            "svg": {
                "path": {
                    "@_d": path.trim(),
                    "@_title": `say "hi" /> ok`,
                    "@_data-x": "it's > 1\tand\t2",
                    "@_empty": ""
                },
                "g": {
                    "use": {
                        "@_href": "#a"
                    },
                    "@_id": "a",
                    "@_class": "b"
                }
            }
        };

        const options = {
            ignoreAttributes: false,
        }
        const parser = new XMLParser(options);

        const result = parser.parse(xmlData);
        // console.log(JSON.stringify(result, null, 4));
        expect(result).toEqual(expected);
    });

    it("should normalize literal tab, LF and CRLF in attribute values when normalizeAttributeValues is set (#920)", function () {
        const parser = new XMLParser({
            ignoreAttributes: false,
            attributeNamePrefix: "",
            normalizeAttributeValues: true
        });

        expect(parser.parse('<r a="x\ny"/>').r.a).toBe("x y");
        expect(parser.parse('<r a="x\ty"/>').r.a).toBe("x y");
        expect(parser.parse('<r a="x\r\ny"/>').r.a).toBe("x y");
        expect(parser.parse('<r a="x\ry"/>').r.a).toBe("x y");
        expect(parser.parse("<r a='x\ny'/>").r.a).toBe("x y");
        // each literal character becomes one space; whitespace is not collapsed
        expect(parser.parse('<r a="x\n\ny"/>').r.a).toBe("x  y");
    });

    it("should keep character references distinct from literal whitespace when normalizeAttributeValues is set (#920)", function () {
        const parser = new XMLParser({
            ignoreAttributes: false,
            attributeNamePrefix: "",
            normalizeAttributeValues: true,
            htmlEntities: true
        });

        expect(parser.parse('<r a="x&#10;y"/>').r.a).toBe("x\ny");
        expect(parser.parse('<r a="x&#9;y"/>').r.a).toBe("x\ty");
        expect(parser.parse('<r a="x&#xD;y"/>').r.a).toBe("x\ry");
        // literal and reference forms in the same value
        expect(parser.parse('<r a="x\ny&#10;z"/>').r.a).toBe("x y\nz");
    });

    it("should preserve literal whitespace in attribute values by default (#920)", function () {
        const parser = new XMLParser({
            ignoreAttributes: false,
            attributeNamePrefix: ""
        });

        expect(parser.parse('<r a="x\ny"/>').r.a).toBe("x\ny");
        expect(parser.parse('<r a="x\ty"/>').r.a).toBe("x\ty");
        // \r\n is still collapsed to \n by line-ending normalization (§2.11)
        expect(parser.parse('<r a="x\r\ny"/>').r.a).toBe("x\ny");
    });

    it("should not normalize text node values when normalizeAttributeValues is set (#920)", function () {
        const parser = new XMLParser({
            ignoreAttributes: false,
            attributeNamePrefix: "",
            normalizeAttributeValues: true
        });

        const result = parser.parse('<r a="x\ny">x\ny</r>');
        expect(result.r.a).toBe("x y");
        expect(result.r["#text"]).toBe("x\ny");
    });
});
