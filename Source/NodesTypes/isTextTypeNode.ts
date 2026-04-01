import type XMLDOM from "@xmldom/xmldom";


export default function isTextTypeNode(XML_Node: XMLDOM.Node): XML_Node is XMLDOM.Text {
  return XML_Node.nodeType === XML_Node.TEXT_NODE;
}
