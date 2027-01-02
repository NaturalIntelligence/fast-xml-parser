"use strict";

import { XMLParser, XMLValidator } from "../src/fxp.js";

describe("XMLParser Data", function () {

    it("should parse attributes having '>' in value", function () {
        const xmlData = `
        <testStep type="restrequest" name="test step name (bankId -> Error)" id="90e453d3-30cd-4958-a3be-61ecfe7a7cbe">
              <settings/>
              <encoding>UTF-8</encoding>
        </testStep>`;

        const expected = {
            "testStep": {
                "type": "restrequest",
                "name": "test step name (bankId -> Error)",
                "id": "90e453d3-30cd-4958-a3be-61ecfe7a7cbe",
                "settings": "",
                "encoding": "UTF-8"
            }
        };

        const options = {
            attributeNamePrefix: "",
            ignoreAttributes: false,
        };
        const parser = new XMLParser(options);
        let result = parser.parse(xmlData);

        //console.log(JSON.stringify(result,null,4));
        expect(result).toEqual(expected);

        result = XMLValidator.validate(xmlData);
        expect(result).toBe(true);
    });

    it("should parse attributes with boolean values and comments", function () {
        const xmlData = `
        <a>
            <bug atr="sasa" boolean>val
                <b/>
                <br/>
                <br b/>
                <c>some<!--single line comment--></c>here
            </bug>as well
        </a>`;

        const expected = {
            "a": {
                "#text": "as well",
                "bug": {
                    "#text": "valhere",
                    "@_atr": "sasa",
                    "@_boolean": true,
                    "b": "",
                    "br": [
                        "",
                        {
                            "@_b": true
                        }
                    ],
                    "c": "some"
                }
            }
        };

        const options = {
            allowBooleanAttributes: true,
            ignoreAttributes: false,
        };
        const parser = new XMLParser(options);
        let result = parser.parse(xmlData);

        // console.log(JSON.stringify(result,null,4));
        expect(result).toEqual(expected);
    });

    it("should parse attributes with valid names", function () {
        const xmlData = `<a:root xmlns:a="urn:none" xmlns:a-b="urn:none">
        <a:a attr="2foo&ampbar&apos;">1</a:a>
        <a:b>2</a:b>
        <a-b:b-a>2</a-b:b-a>
        <a:c>test&amp;\r\nтест&lt;\r\ntest</a:c>
        <a:el><![CDATA[<a>&lt;<a/>&lt;b&gt;2</b>]]]]>\r\n<![CDATA[]]]]><![CDATA[>&amp;]]>a</a:el>
        <c:string lang="ru">\
    &#x441;&#x442;&#x440;&#x430;&#x445;&#x43e;&#x432;&#x430;&#x43d;&#x438;&#x44f;\
    » &#x43e;&#x442; &#x441;&#x443;&#x43c;&#x43c;&#x44b; \
    &#x435;&#x433;&#x43e; &#x430;&#x43a;&#x442;&#x438;&#x432;&#x43e;&#x432;\
    </c:string>
    </a:root>`;

        const expected = {
            "a:root": {
                "@_xmlns:a": "urn:none",
                "@_xmlns:a-b": "urn:none",
                "a:a": {
                    "#text": 1,
                    "@_attr": "2foo&ampbar&apos;"
                },
                "a:b": 2,
                "a-b:b-a": 2,
                "a:c": "test&amp;\nтест&lt;\ntest",
                "a:el": "<a>&lt;<a/>&lt;b&gt;2</b>]]]]>&amp;a",
                "c:string": {
                    "#text": "&#x441;&#x442;&#x440;&#x430;&#x445;&#x43e;&#x432;&#x430;&#x43d;&#x438;&#x44f;    » &#x43e;&#x442; &#x441;&#x443;&#x43c;&#x43c;&#x44b;     &#x435;&#x433;&#x43e; &#x430;&#x43a;&#x442;&#x438;&#x432;&#x43e;&#x432;",
                    "@_lang": "ru"
                }
            }
        };

        const options = {
            allowBooleanAttributes: true,
            ignoreAttributes: false,
            processEntities: false
        };
        const parser = new XMLParser(options);
        let result = parser.parse(xmlData, true);

        //console.log(JSON.stringify(result,null,4));
        expect(result).toEqual(expected);
    });

    it("should parse tagName without whitespace chars", function () {
        const xmlData = `<a:root
         attr='df'>val
    </a:root>`;

        const expected = {
            "a:root": {
                "@_attr": "df",
                "#text": "val",
            }
        };

        const options = {
            allowBooleanAttributes: true,
            ignoreAttributes: false,
        };
        const parser = new XMLParser(options);
        let result = parser.parse(xmlData, true);

        //console.log(JSON.stringify(result,null,4));
        expect(result).toEqual(expected);
    });

    it("should parse XML when namespaced ignored", function () {
        const xmlData = `<root><a:b>c</a:b><a:d/><a:e atr="sasa" boolean></root>`;
        const expected = {
            "root": {
                "b": "c",
                "d": "",
                "e": {
                    "@_atr": "sasa",
                    "@_boolean": true,
                }
            }
        };

        const options = {
            ignoreAttributes: false,
            allowBooleanAttributes: true,
            removeNSPrefix: true,
        };

        const parser = new XMLParser(options);
        let result = parser.parse(xmlData);

        // console.log(JSON.stringify(result,null,4));
        expect(result).toEqual(expected);
    });

    it("should parse XML with undefined as text", function () {
        const xmlData = `<tag><![CDATA[undefined]]><nested>undefined</nested></tag>`;
        const expected = {
            "tag": {
                "#text": "undefined",
                "nested": "undefined"
            }
        };

        const options = {
            allowBooleanAttributes: true,
            ignoreAttributes: false,
        };
        const parser = new XMLParser(options);
        let result = parser.parse(xmlData, true);

        expect(result).toEqual(expected);
    });

    it("should trim \t or \n chars", function () {
        const xmlData = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n" +
            "<MPD\n" +
            "\tavailabilityStartTime=\"2020-02-16T10:52:03.119Z\"\n" +
            "\txmlns:xsi=\"http://www.w3.org/2001/XMLSchema-instance\">\n" +
            "\t<Period\n" +
            "\t\tid=\"1578477220\">\n" +
            "\t</Period>\n" +
            "</MPD>";
        const expected = {
            "?xml": {
                "$": {
                    "version": "1.0",
                    "encoding": "UTF-8"
                }
            },
            "MPD": {
                "$": {
                    "availabilityStartTime": "2020-02-16T10:52:03.119Z",
                    "xmlns:xsi": "http://www.w3.org/2001/XMLSchema-instance"
                },
                "Period": {
                    "$": {
                        "id": "1578477220"
                    }
                }
            }
        }

        const options = {
            ignoreAttributes: false,
            allowBooleanAttributes: true,
            attributesGroupName: "$",
            attributeNamePrefix: "" //TODO attr node prefix should not set when they're grouped
        };
        const parser = new XMLParser(options);
        let result = parser.parse(xmlData);
        // console.log(JSON.stringify(result,null,4));
        expect(result).toEqual(expected);
    });

    it("should error for when closing tag is left to close", function () {
        const xmlData = `<?xml version="1.0"?><tag></tag`;
        expect(() => {
            const parser = new XMLParser();
            parser.parse(xmlData);

        }).toThrowError("Closing Tag is not closed.")
    })
    it("should error for when comment is left to close", function () {
        const xmlData = `<?xml version="1.0"?><!-- bad `;
        expect(() => {
            const parser = new XMLParser();
            parser.parse(xmlData);
        }).toThrowError("Comment is not closed.")
    })
    it("should error for when CDATA is left to close", function () {
        const xmlData = `<?xml version="1.0"?><![CDATA ]`;
        expect(() => {
            const parser = new XMLParser();
            parser.parse(xmlData);
        }).toThrowError("CDATA is not closed.")
    })

    it("should error for when pi tag is left to close", function () {
        const xmlData = `<?xml version="1.0"?><?pi  `;
        expect(() => {
            const parser = new XMLParser();
            parser.parse(xmlData);
        }).toThrowError("Pi Tag is not closed.")
    })

    it("should parse XML when there is a space after tagname", function () {
        const xmlData = `<tag ><![CDATA[undefined]]><nested>undefined</nested></tag>`;
        const expected = {
            "tag": {
                "#text": "undefined",
                "nested": "undefined"
            }
        };

        const options = {
            allowBooleanAttributes: true,
            ignoreAttributes: false,
            // processEntities: false
        };
        const parser = new XMLParser(options);
        let result = parser.parse(xmlData, true);
        // console.log(JSON.stringify(result,null,4));
        expect(result).toEqual(expected);
    });

    it("should parse long text content with entities, CRLF, unicode and preserve metadata offsets", function () {
        const XML_METADATA = XMLParser.getMetaDataSymbol();
        const chunk = "Alpha &amp; beta &lt;gamma&gt; &quot;delta&quot; &apos;epsilon&apos; 😀\r\n";
        const rawText = chunk.repeat(500);
        const decodedText = "Alpha & beta <gamma> \"delta\" 'epsilon' 😀\n".repeat(500);
        const rawEl = `<p lang="en">${rawText}</p>`;
        const xmlData = `<root>\r\n${rawEl}\r\n</root>`;

        const parser = new XMLParser({
            ignoreAttributes: false,
            trimValues: false,
            captureMetaData: true,
        });
        const result = parser.parse(xmlData);
        const meta = result.root.p[XML_METADATA];

        expect(result.root.p["@_lang"]).toBe("en");
        expect(result.root.p["#text"]).toBe(decodedText);
        expect(xmlData.slice(meta.startIndex, meta.endIndex)).toBe(rawEl);

        const orderedParser = new XMLParser({
            preserveOrder: true,
            ignoreAttributes: false,
            trimValues: false,
            captureMetaData: true,
        });
        const ordered = orderedParser.parse(xmlData);
        const pNode = ordered[0].root[1];
        const pMeta = pNode[XML_METADATA];

        expect(pNode.p).toEqual([{ "#text": decodedText }]);
        expect(xmlData.slice(pMeta.startIndex, pMeta.endIndex)).toBe(rawEl);
    });

    it("should handle text split by comments, CDATA and processing instructions", function () {
        const withComments = `<a>one<!--mid-->two<!--end-->three</a>`;
        expect(new XMLParser().parse(withComments)).toEqual({ a: "onetwothree" });
        expect(new XMLParser({ commentPropName: "#comment", preserveOrder: true }).parse(withComments)).toEqual([
            {
                a: [
                    { "#text": "one" },
                    { "#comment": [{ "#text": "mid" }] },
                    { "#text": "two" },
                    { "#comment": [{ "#text": "end" }] },
                    { "#text": "three" },
                ]
            }
        ]);

        const mixed = `<root>pre<![CDATA[<raw>]]>mid<?pi ok?>post</root>`;
        expect(new XMLParser({ preserveOrder: true }).parse(mixed)).toEqual([
            {
                root: [
                    { "#text": "pre" },
                    { "#text": "<raw>" },
                    { "#text": "mid" },
                    { "?pi": [{ "#text": "" }] },
                    { "#text": "post" },
                ]
            }
        ]);
    });

    it("should ignore trailing text without a following tag, leading text and text-only input", function () {
        const parser = new XMLParser();
        const orderedParser = new XMLParser({ preserveOrder: true });

        const trailing = `<root>val</root>trailing text without tag`;
        expect(parser.parse(trailing)).toEqual({ root: "val" });
        expect(orderedParser.parse(trailing)).toEqual([{ root: [{ "#text": "val" }] }]);

        const leading = `leading text<root>ok</root>`;
        expect(parser.parse(leading)).toEqual({ root: "ok" });
        expect(orderedParser.parse(leading)).toEqual([{ root: [{ "#text": "ok" }] }]);

        const textOnly = `plain text without any tags`;
        expect(parser.parse(textOnly)).toEqual({});
        expect(orderedParser.parse(textOnly)).toEqual([]);

        expect(parser.parse("")).toEqual({});
        expect(orderedParser.parse("")).toEqual([]);
    });

    it("should preserve whitespace and single-character text nodes when trimValues is false", function () {
        const xmlData = `<root>  one\r\n  two  <x>a</x><y> </y><z/></root>`;
        const parser = new XMLParser({
            trimValues: false,
            alwaysCreateTextNode: true,
        });
        expect(parser.parse(xmlData)).toEqual({
            root: {
                "#text": "  one\n  two  ",
                x: { "#text": "a" },
                y: { "#text": " " },
                z: { "#text": "" },
            }
        });

        const orderedParser = new XMLParser({
            trimValues: false,
            preserveOrder: true,
        });
        expect(orderedParser.parse(xmlData)).toEqual([
            {
                root: [
                    { "#text": "  one\n  two  " },
                    { x: [{ "#text": "a" }] },
                    { y: [{ "#text": " " }] },
                    { z: [] },
                ]
            }
        ]);
    });
});
