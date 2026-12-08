"use strict";

import { XMLParser, XMLValidator } from "../src/fxp.js";

describe("XMLParser StopNodes", function () {
  it("should support single stopNode with namespace and removeNSPrefix set", function () {
    const xmlData = `<issue><title>test 1</title><namespace:fix1><p>p 1</p><div class="show">div 1</div></namespace:fix1></issue>`;
    const expected = {
      "issue": {
        "title": "test 1",
        "fix1": "<p>p 1</p><div class=\"show\">div 1</div>"
      }
    };

    const options = {
      attributeNamePrefix: "",
      ignoreAttributes: false,
      parseAttributeValue: true,
      removeNSPrefix: true,
      stopNodes: ["issue.fix1"]
    };
    const parser = new XMLParser(options);
    let result = parser.parse(xmlData);

    // console.log(JSON.stringify(result,null,4));
    expect(result).toEqual(expected);

    result = XMLValidator.validate(xmlData);
    expect(result).toBe(true);
  });

  it("should support single stopNode with namespace", function () {
    const xmlData = `<issue><title>test 1</title><namespace:fix1><p>p 1</p><div class="show">div 1</div></namespace:fix1></issue>`;
    const expected = {
      "issue": {
        "title": "test 1",
        "namespace:fix1": "<p>p 1</p><div class=\"show\">div 1</div>"
      }
    };

    const options = {
      attributeNamePrefix: "",
      ignoreAttributes: false,
      parseAttributeValue: true,
      stopNodes: ["issue.namespace:fix1"]
    };
    const parser = new XMLParser(options);
    let result = parser.parse(xmlData);

    // console.log(JSON.stringify(result, null, 4));
    expect(result).toEqual(expected);

    result = XMLValidator.validate(xmlData);
    expect(result).toBe(true);
  });

  it("1a. should support single stopNode", function () {
    const xmlData = `<issue><title>test 1</title><fix1><p>p 1</p><div class="show">div 1</div></fix1></issue>`;
    const expected = {
      "issue": {
        "title": "test 1",
        "fix1": "<p>p 1</p><div class=\"show\">div 1</div>"
      }
    };

    const options = {
      attributeNamePrefix: "",
      ignoreAttributes: false,
      parseAttributeValue: true,
      stopNodes: ["issue.fix1"]
    };
    const parser = new XMLParser(options);
    let result = parser.parse(xmlData);

    // console.log(JSON.stringify(result,null,4));
    expect(result).toEqual(expected);

    result = XMLValidator.validate(xmlData);
    expect(result).toBe(true);
  });

  it("1b. 3. should support more than one stopNodes, with or without attr", function () {
    const xmlData = `<issue><title>test 1</title><fix1 lang="en"><p>p 1</p><div class="show">div 1</div></fix1><fix2><p>p 2</p><div class="show">div 2</div></fix2></issue>`;
    const expected = {
      "issue": {
        "title": "test 1",
        "fix1": {
          "#text": "<p>p 1</p><div class=\"show\">div 1</div>",
          "lang": "en"
        },
        "fix2": "<p>p 2</p><div class=\"show\">div 2</div>"
      }
    };

    const options = {
      attributeNamePrefix: "",
      ignoreAttributes: false,
      parseAttributeValue: true,
      stopNodes: ["issue.fix1", "issue.fix2"]
    };
    const parser = new XMLParser(options);
    let result = parser.parse(xmlData);

    // console.log(JSON.stringify(result,null,4));
    expect(result).toEqual(expected);

    result = XMLValidator.validate(xmlData);
    expect(result).toBe(true);
  });

  it("1c. have two stopNodes, one within the other", function () {
    const xmlData = `<issue><title>test 1</title><fix1 lang="en"><p>p 1</p><fix2><p>p 2</p><div class="show">div 2</div></fix2><div class="show">div 1</div></fix1></issue>`;
    const expected = {
      "issue": {
        "title": "test 1",
        "fix1": {
          "#text": "<p>p 1</p><fix2><p>p 2</p><div class=\"show\">div 2</div></fix2><div class=\"show\">div 1</div>",
          "lang": "en"
        }
      }
    };

    const options = {
      attributeNamePrefix: "",
      ignoreAttributes: false,
      parseAttributeValue: true,
      stopNodes: ["issue.fix1", "issue.fix2"]
    };
    const parser = new XMLParser(options);
    let result = parser.parse(xmlData);

    //console.log(JSON.stringify(result,null,4));
    expect(result).toEqual(expected);

    result = XMLValidator.validate(xmlData);
    expect(result).toBe(true);
  });

  it("2a. stop node has nothing in it", function () {
    const xmlData = `<issue><title>test 1</title><fix1></fix1></issue>`;
    const expected = {
      "issue": {
        "title": "test 1",
        "fix1": ""
      }
    };

    const options = {
      attributeNamePrefix: "",
      ignoreAttributes: false,
      parseAttributeValue: true,
      stopNodes: ["issue.fix1", "issue.fix2"]
    };
    const parser = new XMLParser(options);
    let result = parser.parse(xmlData);

    //console.log(JSON.stringify(result,null,4));
    expect(result).toEqual(expected);

    result = XMLValidator.validate(xmlData);
    expect(result).toBe(true);
  });

  it("2b. stop node is self-closing", function () {
    const xmlData = `<issue><title>test 1</title><fix1/></issue>`;
    const expected = {
      "issue": {
        "title": "test 1",
        "fix1": ""
      }
    };

    const options = {
      attributeNamePrefix: "",
      ignoreAttributes: false,
      parseAttributeValue: true,
      stopNodes: ["issue.fix1", "issue.fix2"]
    };
    const parser = new XMLParser(options);
    let result = parser.parse(xmlData);

    //console.log(JSON.stringify(result,null,4));
    expect(result).toEqual(expected);

    result = XMLValidator.validate(xmlData);
    expect(result).toBe(true);
  });

  it("5. stopNode at root level", function () {
    const xmlData = `<fix1><p>p 1</p><div class="show">div 1</div></fix1>`;
    const expected = {
      "fix1": "<p>p 1</p><div class=\"show\">div 1</div>"
    };

    const options = {
      attributeNamePrefix: "",
      ignoreAttributes: false,
      stopNodes: ["fix1", "fix2"]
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

  it("should skip all nodes of given name irrespective of their level", function () {
    const xmlData = `
        <root>
          <fix1>
            <p>p 1</p>
            <div class="show">div 1</div>
          </fix1>
          <another>
            <fix1>
              <nested>str</nested>
            </fix1>
          </another>
        </root>`;
    const expected = {
      "root": {
        "fix1": "\n            <p>p 1</p>\n            <div class=\"show\">div 1</div>\n          ",
        "another": {
          "fix1": "\n              <nested>str</nested>\n            "
        }
      }
    };

    const options = {
      attributeNamePrefix: "",
      ignoreAttributes: false,
      stopNodes: ["..fix1", "fix2"]
    };
    const parser = new XMLParser(options);
    let result = parser.parse(xmlData);

    //console.log(JSON.stringify(result, null, 4));
    //console.log(JSON.stringify(expected, null, 4));
    expect(result).toEqual(expected);

    result = XMLValidator.validate(xmlData, {
      allowBooleanAttributes: true
    });
    expect(result).toBe(true);
  });

  it("should call tagValueProcessor for stop Node", function () {
    const XMLdata = `
      <products capture-installed="true">
      <script/>
      <product>
      <pid>8</pid>
      <modelno>6273033</modelno>
      <name>
      <![CDATA[ Big Red Truck ]]>
      </name>
      <category>
      <![CDATA[ Toys]]>
      </category>
      <currency>USD</currency>
      <price><actualprice>19.20</actualprice></price>
    </product>
      `;

    const expected = {
      "products": {
        "script": "",
        "product": {
          "pid": "8",
          "modelno": "6273033",
          "name": " Big Red Truck ",
          "category": " Toys",
          "currency": "USD",
          "price": `<actualprice>19.20</actualprice>`
        }
      }
    };

    const options = {
      ignoreAttributes: true,
      stopNodes: [
        "products.product.price"
      ],
      tagValueProcessor: (tagName, tagValue, jPath, hasAttributes, isLeafNode) => {
        if (jPath === 'products.product.price') {
          // console.log(tagName, tagValue, jPath, hasAttributes, isLeafNode);
          return /([0-9]+\.[0-9]+)/.exec(tagValue)[1]
        }
      },
      // preserveOrder: true,
    };
    const parser = new XMLParser(options);
    let result = parser.parse(XMLdata);
    // console.log(JSON.stringify(result, null,4));

    expect(expected).toEqual(result);
  });

  it("should skip self-closing stop nodes", function () {
    const XMLdata = `<root><foo name="bar"></foo><bar name="bar"/></root>`;

    const expected = [{
      root: [
        { foo: [{ '#text': '' }] },
        { bar: [{ '#text': '' }] }
      ]
    }];

    const options = {
      // ignoreAttributes: true,
      stopNodes: ["*.foo", "*.bar"],
      preserveOrder: true,
    };
    const parser = new XMLParser(options);
    let result = parser.parse(XMLdata);
    // console.log(JSON.stringify(result, null,4));

    expect(expected).toEqual(result);
  });
  it("should skip unpaired stop nodes", function () {
    const XMLdata = `<root><foo name="bar"></foo><bar name="bar"></root>`;

    const expected = [{
      root: [
        { foo: [{ '#text': '' }] },
        { bar: [{ '#text': '' }] }
      ]
    }];

    const options = {
      // ignoreAttributes: true,
      stopNodes: ["*.foo", "*.bar"],
      unpairedTags: ["bar"],
      preserveOrder: true,
    };
    const parser = new XMLParser(options);
    let result = parser.parse(XMLdata);
    // console.log(JSON.stringify(result, null,4));

    expect(expected).toEqual(result);
  });

  it("should not incorrectly close the stop node if the same tag name appears inside", function () {
    const xmlData = `<issue><title>test 1</title><fix1><p>p 1</p><div class="show">div 1</div><other><fix1>more</fix1></other></fix1><last>something</last></issue>`;
    const expected = {
      issue: {
        title: 'test 1',
        fix1: '<p>p 1</p><div class="show">div 1</div><other><fix1>more</fix1></other>',
        last: 'something'
      },
    };

    const options = {
      attributeNamePrefix: "",
      ignoreAttributes: false,
      parseAttributeValue: true,
      stopNodes: ["issue.fix1"]
    };
    const parser = new XMLParser(options);
    let result = parser.parse(xmlData);

    // console.log(JSON.stringify(result,null,4));
    expect(result).toEqual(expected);

    result = XMLValidator.validate(xmlData);
    expect(result).toBe(true);
  });
  it("should allow CDATA, comment or any other special tag inside", function () {
    const xmldata = `<a><b b="23"><![CDATA[']]></b><b>'</b></a>`;

    const stopNodes = [
      '*.b',
    ];

    const options = {
      stopNodes,
    };
    const expected = {
      "a": {
        "b": [
          "<![CDATA[']]>",
          "'"
        ]
      }
    };
    const parser = new XMLParser(options);
    let jObj = parser.parse(xmldata);
    // console.log(JSON.stringify(jObj,null,4));
    expect(jObj).toEqual(expected);
  });

  it("should allow self closing tag with same tag-name", function () {
    const xmldata = `<b><b /></b>`;
    const expected = {
      "b": "<b />"
    };
    const stopNodes = ['b'];

    const options = {
      stopNodes,
    };

    const parser = new XMLParser(options);
    let jObj = parser.parse(xmldata);
    // console.log(JSON.stringify(jObj, null, 4));
    expect(jObj).toEqual(expected);
  });
  it("should parse self closing stop node without attributes", function () {

    const xmlData = `<script/>`;
    const options = {
      allowBooleanAttributes: true,
      ignoreAttributes: false,
      stopNodes: ["*.pre", "*.script"],
    };
    const expected = {
      "script": ""
    }
    const parser = new XMLParser(options);
    // console.log(JSON.stringify(parser.parse(xml)));

    let result = parser.parse(xmlData);

    // console.log(JSON.stringify(result,null,4));
    expect(result).toEqual(expected);

  });
  it("should parse attributes correctly for self closing stop node", function () {

    const xmlData = `<script src="some.js" />`;
    const options = {
      allowBooleanAttributes: true,
      ignoreAttributes: false,
      stopNodes: ["*.pre", "*.script"],
    };
    const expected = {
      "script": {
        "@_src": "some.js"
      }
    }
    const parser = new XMLParser(options);
    let result = parser.parse(xmlData);

    // console.log(JSON.stringify(result, null, 4));
    expect(result).toEqual(expected);

  });

  it("(PR #818) should parse stop node when namespace is set to be removed", function () {

    const xmlData = `<root><ns:code>safe <ns:code>nested</ns:code> still raw</ns:code></root>`;
    const options = {
      stopNodes: ["root.ns::code"],
      removeNSPrefix: true
    };

    const expected = {
      "root": {
        "code": "safe <ns:code>nested</ns:code> still raw"
      }
    }

    // const result = XMLValidator.validate(xmlData)
    const parser = new XMLParser(options);
    const result = parser.parse(xmlData);

    // console.log(JSON.stringify(result, null, 4));
    expect(result).toEqual(expected);

  });

  it("(issue #943) should not miscount a self-closing tag with a quoted greater-than sign after a stray quote", function () {

    const xmlData = `<root><raw><bad '><raw a=">"/>tail</raw><after/></root>`;
    const options = {
      stopNodes: ["root.raw"]
    };

    const expected = {
      "root": {
        "raw": `<bad '><raw a=">"/>tail`,
        "after": ""
      }
    }

    const parser = new XMLParser(options);
    const result = parser.parse(xmlData);

    expect(result).toEqual(expected);

  });

  it("(issue #943) should count an opening tag with a quoted greater-than sign after a stray quote", function () {

    const xmlData = `<root><raw><bad '><raw a=">">inner</raw>tail</raw><after/></root>`;
    const options = {
      stopNodes: ["root.raw"]
    };

    const expected = {
      "root": {
        "raw": `<bad '><raw a=">">inner</raw>tail`,
        "after": ""
      }
    }

    const parser = new XMLParser(options);
    const result = parser.parse(xmlData);

    expect(result).toEqual(expected);

  });

  it("(issue #943) should not end a stop node at a nested closing tag when raw text holds a '<' comparison", function () {

    const raw = `<bad '>a < b ? "<raw>inner</raw>" : c > d`;
    const xmlData = `<root><raw>${raw}</raw><after/></root>`;
    const options = {
      stopNodes: ["root.raw"]
    };

    const expected = {
      "root": {
        "raw": raw,
        "after": ""
      }
    }

    const parser = new XMLParser(options);
    const result = parser.parse(xmlData);

    expect(result).toEqual(expected);

  });
});
