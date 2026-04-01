import type XMLDOM from "@xmldom/xmldom";


export default function isElementTypeNode(XML_Node: XMLDOM.Node): XML_Node is XMLDOM.Element {
  return XML_Node.nodeType === XML_Node.ELEMENT_NODE;
}
