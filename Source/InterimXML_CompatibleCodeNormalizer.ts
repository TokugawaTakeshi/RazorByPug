/* ━━━ < Imports ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
/* ┅┅┅ Node Types ┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅ */
import isElementTypeNode from "././NodesTypes/isElementTypeNode";
import isTextTypeNode from "./NodesTypes/isTextTypeNode";

/* ┅┅┅ General Utils ┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅ */
import * as XMLDOM from "@xmldom/xmldom";
import HTML_TagsEnumeration, { voidHtmlTags as SelfClosingHTML_TagsEnumeration } from "html-tags";

/* ┅┅┅ Utils ┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅ */
import {
  IndentationCoordinator,
  Logger,
  removeSpecificCharacterFromCertainPosition,
  explodeStringToLines,
  getLastElementOfArray,
  mergeMaps,
  insertSubstringIf,
  isUndefined,
  isNull,
  isNotNull
} from "@yamato-daiwa/es-extensions";
import getOneEntryOfMap from "./Incubators/@yamato-daiwa/es-extensions/Maps/getOneEntryOfMap";
/* ━━━ Imports > ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */


export default class InterimXML_CompatibleCodeNormalizer {

  /* ━━━ Static Fields ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
  private static readonly allHTML_Tags: Set<string> = new Set(HTML_TagsEnumeration);
  private static readonly selfClosingHTML_Tags: Set<string> = new Set<string>(SelfClosingHTML_TagsEnumeration);
  private static readonly PREFERRED_MAXIMAL_CHARACTERS_COUNT_PER_LINE: number = 120;

  private static readonly defaultEmptyLinesDirectives: ReadonlyMap<string, number> = new Map([
    [ "rbp-inherits|*", 2 ],
    [ "rbp-layout|*", 2 ],
    [ "rbp-inherits|rbp-layout", 1 ],
    [ "rbp-using|rbp-using", 0 ],
    [ "rbp-using|rbp-layout", 1 ],
    [ "PageTitle|HeadContent", 1 ],
    [ "HeadContent|*", 2 ]
  ]);


  /* ━━━ Fields ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
  private readonly XML_Document: XMLDOM.Document;

  private readonly linesOfOutputCode: Array<string> = [];
  private readonly indentationCoordinator: IndentationCoordinator = new IndentationCoordinator();
  private readonly emptyLinesDirectives: ReadonlyMap<string, number>;

  private currentlyIteratedDepthLevel__numerationFrom0: number = 0;
  private currentNodeNumberAmongChildren__numerationFrom1: number = 1;
  private previousNodeByDepthLevels__numerationFrom1: Array<XMLDOM.Node | undefined> = [];
  private mustExpectControlStructureClosingBracket: boolean = false;


  /* ━━━ Public Method ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
  public static normalize(
    XML_CompatibleCode: string,
    { defaultEmptyLinesDirectives = new Map() }:
        Readonly<{ defaultEmptyLinesDirectives?: ReadonlyMap<string, number>; }> =
            {}
  ): string {

    const selfInstance: InterimXML_CompatibleCodeNormalizer =
        new InterimXML_CompatibleCodeNormalizer(XML_CompatibleCode, { defaultEmptyLinesDirectives });

    /* [ Theory ] Unlike XML, for the Razor, the arbitrary number of top-level elements is allowed. */
    for (const topLevelNode of Array.from(selfInstance.XML_Document.firstChild?.childNodes ?? [])) {
      selfInstance.normalizeXML_Node(topLevelNode);
      selfInstance.currentNodeNumberAmongChildren__numerationFrom1++;
    }

    return selfInstance.linesOfOutputCode.join("\n");

  }


  /* ━━━ Constructor ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
  private constructor(
    XML_CompatibleCode: string,
    { defaultEmptyLinesDirectives }: Readonly<{ defaultEmptyLinesDirectives: ReadonlyMap<string, number>; }>
  ) {

    const trimmedXML_CompatibleCode: string = XML_CompatibleCode.trim();

    /* [ Theory ] Need the single root for the valid XML. */
    this.XML_Document =
        new XMLDOM.DOMParser().parseFromString(
            trimmedXML_CompatibleCode.startsWith("<TemporaryRoot>") && trimmedXML_CompatibleCode.endsWith("</TemporaryRoot>") ?
                XML_CompatibleCode :
                `<TemporaryRoot>${ XML_CompatibleCode }</TemporaryRoot>`,
            "text/xml"
        );

    this.indentationCoordinator = new IndentationCoordinator();

    this.emptyLinesDirectives = mergeMaps(
      InterimXML_CompatibleCodeNormalizer.defaultEmptyLinesDirectives,
      defaultEmptyLinesDirectives
    );

  }


  /* ━━━ Private Methods ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
  private normalizeXML_Node(targetXML_Node: XMLDOM.Node): void {

    if (isElementTypeNode(targetXML_Node)) {
      this.processElementNode(targetXML_Node);
      return;
    }


    if (isTextTypeNode(targetXML_Node)) {
      this.processTextTypeNode(targetXML_Node);
    }

  }


  /* ┅┅┅ Processing by the Node Types ┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅ */
  private processElementNode(targetElementNode: XMLDOM.Element): void {

    this.insertEmptyLinesIfMust(targetElementNode);

    const hasTargetElementNodeBeenSpeciallyProcessed: boolean =
        this.handleElementIfSpecialProcessingIsRequired(targetElementNode);

    if (hasTargetElementNodeBeenSpeciallyProcessed) {
      this.previousNodeByDepthLevels__numerationFrom1[this.currentlyIteratedDepthLevel__numerationFrom0] = targetElementNode;
      return;
    }

    const tagName: string = targetElementNode.nodeName;

    const isSelfClosingTag: boolean =
        InterimXML_CompatibleCodeNormalizer.allHTML_Tags.has(tagName) ?
            InterimXML_CompatibleCodeNormalizer.selfClosingHTML_Tags.has(tagName) :
            isNull(targetElementNode.firstChild);

    const attributes: ReadonlyMap<string, string> = new Map<string, string>(
      Array.from(targetElementNode.attributes).map(InterimXML_CompatibleCodeNormalizer.processAttributes)
    );

    let indexOfCodeLineWithTagOpening: number;

    switch (attributes.size) {

      case 0: {

        this.linesOfOutputCode.push(
          [
            `${ this.indentationCoordinator.insertIndent() }<${ tagName }`,
            isSelfClosingTag ? "/>" : ">"
          ].join("")
        );

        indexOfCodeLineWithTagOpening = this.linesOfOutputCode.length - 1;

        break;

      }

      case 1: {

        const [ attributeName, attributeValue ]: Readonly<[ string, string ]> = getOneEntryOfMap(attributes);

        this.linesOfOutputCode.push(
          [
            `${ this.indentationCoordinator.insertIndent() }<${ tagName } ${ attributeName }="${ attributeValue }"`,
            isSelfClosingTag ? "/>" : ">"
          ].join("")
        );

        indexOfCodeLineWithTagOpening = this.linesOfOutputCode.length - 1;

        break;

      }

      default: {

        this.linesOfOutputCode.push(`${ this.indentationCoordinator.insertIndent() }<${ tagName }`);

        indexOfCodeLineWithTagOpening = this.linesOfOutputCode.length - 1;

        this.indentationCoordinator.incrementIndent();

        for (const [ attributeName, attributeValue ] of attributes) {
          this.linesOfOutputCode.push(
            `${ this.indentationCoordinator.insertIndent() }${ attributeName }="${ attributeValue }"`
          );
        }

        this.indentationCoordinator.decrementIndent();

        this.linesOfOutputCode.push(
          `${ this.indentationCoordinator.insertIndent() }${ insertSubstringIf("/", isSelfClosingTag) }>`
        );

      }

    }


    const hasAtLeastOneChild: boolean = isNotNull(targetElementNode.firstChild);

    this.previousNodeByDepthLevels__numerationFrom1[this.currentlyIteratedDepthLevel__numerationFrom0] = targetElementNode;

    if (hasAtLeastOneChild) {

      const currentNodeNumberAmongChildrenAtCurrentLevel__numerationFrom1: number =
          this.currentNodeNumberAmongChildren__numerationFrom1;

      this.currentlyIteratedDepthLevel__numerationFrom0++;
      this.currentNodeNumberAmongChildren__numerationFrom1 = 1;

      this.indentationCoordinator.incrementIndent();

      for (const childNode of Array.from(targetElementNode.childNodes)) {
        this.normalizeXML_Node(childNode);
      }

      this.currentlyIteratedDepthLevel__numerationFrom0--;
      this.currentNodeNumberAmongChildren__numerationFrom1 = currentNodeNumberAmongChildrenAtCurrentLevel__numerationFrom1;

      this.indentationCoordinator.decrementIndent();

    }

    if (!isSelfClosingTag) {

      /*
       * [ Theory ]
       * The cases like single-line heading, e.g. `<h1 class="SettingsTopPage-TopHeading">@localization.topHeading</h1>`
       * */
      if (indexOfCodeLineWithTagOpening === this.linesOfOutputCode.length - 1) {

        this.linesOfOutputCode[indexOfCodeLineWithTagOpening] =
            `${ this.linesOfOutputCode[indexOfCodeLineWithTagOpening] }</${ tagName }>`;

        return;

      }


      this.linesOfOutputCode.push(`${ this.indentationCoordinator.insertIndent() }</${ tagName }>`);

    }

  }

  private processTextTypeNode(targetXML_Node: XMLDOM.Text): void {

    const rawTextContent: string = targetXML_Node.textContent ?? "";
    const trimmedTextContent: string = rawTextContent.trim();

    if (
      rawTextContent.startsWith("@if") ||
        rawTextContent.startsWith("@for") ||
        rawTextContent.startsWith("@foreach")
    ) {

      this.linesOfOutputCode.push(`${ this.indentationCoordinator.insertIndent() }${ trimmedTextContent }`);
      this.indentationCoordinator.incrementIndent();
      this.mustExpectControlStructureClosingBracket = true;

      return;

    }


    if (trimmedTextContent === "}" && this.mustExpectControlStructureClosingBracket) {
      this.linesOfOutputCode.push(`${ this.indentationCoordinator.decrementIndentAndInsert() }}`);
      this.mustExpectControlStructureClosingBracket = false;
      return;
    }


    const hasAtLeastOneLineBreak: boolean = rawTextContent.includes("\n");

    if (hasAtLeastOneLineBreak) {

      for (const textLine of explodeStringToLines({ targetString: rawTextContent, mustIgnoreCarriageReturn: true })) {
        this.linesOfOutputCode.push(`${ this.indentationCoordinator.insertIndent() }${ textLine }`);
      }

      return;

    }


    /* [ Convention ] Wrap the dynamic content with `@()` instead of plain `@` for better contrast. */
    const finalTextContent: string =
        rawTextContent.startsWith("@") && !rawTextContent.startsWith("@(") ?
            `@(${ 
              removeSpecificCharacterFromCertainPosition({ 
                targetString: rawTextContent, 
                fromFirstPosition: true, 
                targetCharacter: "@" 
              })
            })` :
            rawTextContent;

    const hasSiblings: boolean = (targetXML_Node.parentNode?.childNodes.length ?? 1) !== 1;

    if (hasSiblings) {
      this.linesOfOutputCode.push(`${ this.indentationCoordinator.insertIndent() }${ finalTextContent }`);
      return;
    }


    /*
     * [ Convention ]
     * If the last code line fully including the opening tag and the total length with `finalTextContent` will not
     *  exceed `PREFERRED_MAXIMAL_CHARACTERS_COUNT_PER_LINE`, generate the single-line tag like
     * `<h1 class="SigningInPage-TopHeading">@(localization.metadata)</h1>`
     * */
    const lastCodeLine: string = getLastElementOfArray(this.linesOfOutputCode, { mustThrowErrorIfArrayIsEmpty: true });

    if (lastCodeLine.trim() === ">") {
      this.linesOfOutputCode.push(`${ this.indentationCoordinator.insertIndent() }${ finalTextContent }`);
      return;
    }


    const codeLineWithOpeningTagAndContent: string =
        `${ getLastElementOfArray(this.linesOfOutputCode, { mustThrowErrorIfArrayIsEmpty: true }) }${ finalTextContent }`;

    if (
      codeLineWithOpeningTagAndContent.length <
          InterimXML_CompatibleCodeNormalizer.PREFERRED_MAXIMAL_CHARACTERS_COUNT_PER_LINE
    ) {
      this.linesOfOutputCode[this.linesOfOutputCode.length - 1] = codeLineWithOpeningTagAndContent;
      return;
    }


    this.linesOfOutputCode.push(`${ this.indentationCoordinator.insertIndent() }${ finalTextContent }`);

  }


  /* ┅┅┅ Routines ┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅ */

  /** @return { boolean } Has target element been specially processed.. */
  private handleElementIfSpecialProcessingIsRequired(targetElementNode: XMLDOM.Element): boolean {

    switch (targetElementNode.nodeName) {

      case "rpb-empty_line": {
        this.linesOfOutputCode.push("");
        return true;
      }

      case "rbp-page": {
        this.linesOfOutputCode.push(InterimXML_CompatibleCodeNormalizer.generatePageDirective(targetElementNode));
        return true;
      }

      case "rbp-using": {
        this.linesOfOutputCode.push(InterimXML_CompatibleCodeNormalizer.generateUsingDirective(targetElementNode));
        return true;
      }

      case "rbp-inherits": {
        this.linesOfOutputCode.push(InterimXML_CompatibleCodeNormalizer.generateInheritsDirective(targetElementNode));
        return true;
      }

      case "rbp-layout": {
        this.linesOfOutputCode.push(InterimXML_CompatibleCodeNormalizer.generateLayoutDirective(targetElementNode));
        return true;
      }

      case "Body": {
        this.linesOfOutputCode.push(`${ this.indentationCoordinator.insertIndent() }@Body`);
        return true;
      }

      case "PageTitle": {
        this.linesOfOutputCode.push(`<PageTitle>${ targetElementNode.textContent }</PageTitle>`);
        return true;
      }

      case "rbp-stylesheet": {

        this.linesOfOutputCode.push(
          InterimXML_CompatibleCodeNormalizer.generateLinkToStylesheet(targetElementNode, this.indentationCoordinator)
        );

        return true;

      }

    }


    return false;

  }

  private static processAttributes(attribute: XMLDOM.Attr): [ string, string ] {

    const key: string = attribute.name;

    switch (key) {

      case "at-ref": return [ "@ref", attribute.value ];
      case "at-attributes": return [ "@attributes", attribute.value ];

      default: return [ key, attribute.value ];

    }

  }

  /* eslint-disable @typescript-eslint/member-ordering --
   * The following methods are grouped logically, are they static or no depends only on the need for the context variable.
   * */
  private insertEmptyLinesIfMust(currentNode: XMLDOM.Element): void {

    const parentNode: XMLDOM.Node | null = currentNode.parentNode;

    if (isNull(parentNode) || parentNode.nodeName === "TemporaryRoot") {

      const previousNodeAtSameLevel: XMLDOM.Node | undefined =
          this.previousNodeByDepthLevels__numerationFrom1[this.currentlyIteratedDepthLevel__numerationFrom0];

      if (isUndefined(previousNodeAtSameLevel)) {
        return;
      }


      if (isElementTypeNode(previousNodeAtSameLevel)) {

        let emptyLinesCount: number | undefined;

        if (isElementTypeNode(currentNode)) {
          emptyLinesCount =
              this.emptyLinesDirectives.get(`${ previousNodeAtSameLevel.nodeName }|${ currentNode.nodeName }`);
        }

        if (isUndefined(emptyLinesCount)) {
          emptyLinesCount = this.emptyLinesDirectives.get(`${ previousNodeAtSameLevel.nodeName }|*`);
        }

        this.linesOfOutputCode.push(...new Array<string>(emptyLinesCount ?? 1).fill(""));

      }

    }

  }


  /* ┅┅┅ Special Processings ┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅ */
  private static generatePageDirective(elementNode: XMLDOM.Element): string {

    if (
      isNull(elementNode.firstChild) ||
          elementNode.childNodes.length !== 1 ||
          !isTextTypeNode(elementNode.firstChild) ||
          isNull(elementNode.textContent)
    ) {
      Logger.throwErrorWithFormattedMessage({
        errorType: "InvalidSyntaxError",
        description: "The element with name \"rbp-page\" must have single child of text type.",
        title: "Invalid Syntax",
        occurrenceLocation: "interimXML_CompatibleCodeNormalizer.generatePageDirective(elementNode)"
      });
    }


    return `@page "${ elementNode.textContent.trim() }"`;

  }

  private static generateUsingDirective(elementNode: XMLDOM.Element): string {

    if (
      isNull(elementNode.firstChild) ||
          elementNode.childNodes.length !== 1 ||
          !isTextTypeNode(elementNode.firstChild) ||
          isNull(elementNode.textContent)
    ) {
      Logger.throwErrorWithFormattedMessage({
        errorType: "InvalidSyntaxError",
        description: "The element with name \"rbp-using\" must have single child of text type.",
        title: "Invalid Syntax",
        occurrenceLocation: "interimXML_CompatibleCodeNormalizer.generateUsingDirective(elementNode)"
      });
    }


    return `@using ${ elementNode.textContent.trim() }`;

  }

  private static generateInheritsDirective(elementNode: XMLDOM.Element): string {

    if (
      isNull(elementNode.firstChild) ||
          elementNode.childNodes.length !== 1 ||
          !isTextTypeNode(elementNode.firstChild) ||
          isNull(elementNode.textContent)
    ) {
      Logger.throwErrorWithFormattedMessage({
        errorType: "InvalidSyntaxError",
        description: "The element with name \"rbp-inherits\" must have single child of text type.",
        title: "Invalid Syntax",
        occurrenceLocation: "interimXML_CompatibleCodeNormalizer.generateInheritsDirective(elementNode)"
      });
    }


    return `@inherits ${ elementNode.textContent.trim() }`;

  }

  private static generateLayoutDirective(elementNode: XMLDOM.Element): string {

    if (
      isNull(elementNode.firstChild) ||
          elementNode.childNodes.length !== 1 ||
          !isTextTypeNode(elementNode.firstChild) ||
          isNull(elementNode.textContent)
    ) {
      Logger.throwErrorWithFormattedMessage({
        errorType: "InvalidSyntaxError",
        description: "The element with name \"rpb-layout\" must have single child of text type.",
        title: "Invalid Syntax",
        occurrenceLocation: "interimXML_CompatibleCodeNormalizer.generateLayoutDirective(elementNode)"
      });
    }


    return `@layout ${ elementNode.textContent.trim() }`;

  }

  private static generateLinkToStylesheet(elementNode: XMLDOM.Element, indentationCoordinator: IndentationCoordinator): string {

    const assetPath: string | undefined = elementNode.attributes.getNamedItem("asset")?.value;

    if (isUndefined(assetPath)) {
      Logger.throwErrorWithFormattedMessage({
        errorType: "InvalidSyntaxError",
        description: "The element with name \"stylesheet\" must have the \"asset\" attribute.",
        title: "Invalid Syntax",
        occurrenceLocation: "interimXML_CompatibleCodeNormalizer.generateLinkToStylesheet(elementNode)"
      });
    }


    return `${ indentationCoordinator.insertIndent() }<link rel="stylesheet" href=@Assets["${ assetPath }"] />`;

  }
  /* eslint-enable @typescript-eslint/member-ordering */

}
