# Razor by Pug

The tools for transpiling XML-compatible code, originally written as Pug code, to Razor code.
Includes:

+ The Pug mixins for writing the initial code
+ The normalizer of the interim XML-compatible code to valid Razor code

Thus, to get the output Razor code from the Pug code, it is required to:

1. Write the initial Pug code according to the [following conventions](#writing-of-the-initial-code)
2. Compile it to the interim XML-compatible code. The plain Pug compiler is enough.
3. Compile the interim XML-compatible code to final Razor code. 
   That is what this package does (see [Node.js API](#nodejs-api))

The [@yamato-daiwa/automation](https://www.npmjs.com/package/@yamato-daiwa/automation) can do the second and third
  steps at once since version 0.9. 

The output code is formatted.
Currently, the formatting is not configurable.


## Installation

```
npm i razor-by-pug -D -E
```


## Writing of the Initial Code
### Including the Pug Mixins

Include the following file in each of your `razor.pug` files:

```
include [RELATIVE_PATH_TO]/node_modules/razor-by-pug/Mixins.pug
```

`[RELATIVE_PATH_TO]` depends on the position of the parent directory of the target `.pug` file in relation
  to the `node_modules` directory; usually, `[RELATIVE_PATH_TO]` is something like `../../`. 


### Attributes
#### Dynamic Values

All dynamic values must be wrapped with double quotes to be correctly processed.

```pug
//- Do
<button aria-label="@buttonScreenReaderGuidance">✓</button>

//- Don't: is is the invalid Pug syntax
<button aria-label=@buttonScreenReaderGuidance>✓</button>
```


### At-attributes

The at-attributes like `@ref` are not being processed by Pug.
Specify the `at-` prefix instead of `@`:

```pug
// Do
button(
  type="submit"
  at-ref="@submittingButton"
)

// Don't: `@ref` is the invalid Pug syntax 
button(
  type="submit"
  @ref="@submittingButton"
)
```

### Mixins
#### <code>Body</code>

Corresponds to the [`@Body` directive](https://learn.microsoft.com/en-us/aspnet/core/blazor/components/layouts?view=aspnetcore-10.0#create-a-layout-component).
No parameters, child nodes or usage variations.

<dl>
  <dt>Source Pug Code</dt>
  <dd><code>+Body</code></dd>
  <dt>Interim XML-compatible code</dt>
  <dd><code>&lt;Body&gt;&lt;/Body&gt;</code></dd>
  <dt>Output Razor Code</dt>
  <dd><code>@Body</code></dd>
</dl>


#### <code>inherits</code>

Corresponds to the [`@inherits` directive](https://learn.microsoft.com/en-us/aspnet/core/mvc/views/razor?view=aspnetcore-10.0#inherits).
Must be specified with either the fully qualified name of the target class or a path to this class relative to the project root
  (`/` separators and `.razor` or `razor.cs` filename extensions will be correctly processed).

<dl>
  <dt>Source Pug Code</dt>
  <dd><code>+inherits("Fully.Qualified.Name")</code></dd>
  <dt>Interim XML-compatible code</dt>
  <dd><code>&lt;inherits&gt;Fully.Qualified.Name&lt;/inherits&gt;</code></dd>
  <dt>Output Razor Code</dt>
  <dd><code>@inherits Fully.Qualified.Name</code></dd>
</dl>


#### <code>layout</code>

Corresponds to the [`@layout` directive](https://learn.microsoft.com/en-us/aspnet/core/mvc/views/razor?view=aspnetcore-10.0#layout).
Must be specified with either the fully qualified name of the target class or a path to this class relative to the project root
  (`/` separators and `.razor` or `razor.cs` filename extensions will be correctly processed).

<dl>
  <dt>Source Pug Code</dt>
  <dd><code>+layout("Layouts.Main.MainLayout")</code></dd>
  <dt>Interim XML-compatible code</dt>
  <dd><code>&lt;rbp-layout&gt;Layouts.Main.MainLayout&lt;/rbp-layout&gt;</code></dd>
  <dt>Output Razor Code</dt>
  <dd><code>@layout Layouts.Main.MainLayout</code></dd>
</dl>


#### <code>page</code>

Corresponds to the [`@page` directive](https://learn.microsoft.com/en-us/aspnet/core/mvc/views/razor?view=aspnetcore-10.0#page).
Must be specified with a valid route.

<dl>
  <dt>Source Pug Code</dt>
  <dd><code>+page("/about")</code></dd>
  <dt>Interim XML-compatible code</dt>
  <dd><code>&lt;rbp-page&gt;/about&lt;/rbp-page&gt;</code></dd>
  <dt>Output Razor Code</dt>
  <dd><code>@page /about</code></dd>
</dl>


#### <code>StyleSheetsFromAssets</code>

Used to generate the `link` elements with references to assets, like:  

```cml
<link rel="stylesheet" href="@Assets["_content/MainApplication.Shared/layouts/AccessControlLayout.css"]" />
<link rel="stylesheet" href="@Assets["_content/MainApplication.Shared/pages/AccessControl/SigningInPage.css"]" />
```

Such syntax is not XML-compatible because it includes the nested quotes, thus it can not be retrieved from the pure Pug.
Even [blazorfmt](https://www.nuget.org/packages/BlazorLore.Format.Cli/1.0.1) can't handle it.
At the same time, the external quotes are optional.

Instead, this mixin outputs the `rbp-stylesheet` synthetic tag with the `asset` attribute.

<dl>
  <dt>Source Pug Code</dt>
  <dd><pre><code>
+StyleSheetsFromAssets([
  "SampleApp.Shared/layouts/AccessControlLayout.css",
  "SampleApp.Shared/pages/AccessControl/SigningInPage.css"
])
  </code></pre></dd>
  <dt>Interim XML-compatible code</dt>
  <dd><pre><code>
&lt;rbp-stylesheet asset="_content/SampleApp.Shared/layouts/AccessControlLayout.css"&gt;&lt;/rbp-stylesheet&gt;
&lt;rbp-stylesheet asset="_content/SampleApp.Shared/pages/AccessControl/SigningInPage.css"&gt;&lt;/rbp-stylesheet&gt;
  </code></pre></dd>
  <dt>Output Razor Code</dt>
  <dd><pre><code>
&lt;link rel="stylesheet" href=@Assets["_content/SampleApp.Shared/layouts/AccessControlLayout.css"] /&gt;
&lt;link rel="stylesheet" href=@Assets["_content/SampleApp.Shared/pages/AccessControl/SigningInPage.css"] /&gt;
  </code></pre></dd>
</dl>


#### <kbd>using</kbd>

The [@using directive](https://learn.microsoft.com/en-us/aspnet/core/mvc/views/razor?view=aspnetcore-10.0#using).
Accepts:

+ A string represents fully qualified name
+ An array of elements of the following types:
  + A string represents fully qualified name
  + An array of 2 elements for the generating of the using alias directive. 
    For `@using A = X.Y.Z`, is must be [ "A", "X.Y.Z" ].

<dl>
  <dt>Source Pug Code</dt>
  <dd><pre><code>
+using([ 
  "YamatoDaiwa.Frontend.GUI_Components.Controls.Validatables.TextBox",
  "YamatoDaiwa.Frontend.GUI_Components.Controls.Buttons.Plain",
  [ "TasksSharedState", "Client.SharedState.TasksSharedState" ]
])
  </code></pre></dd>
  <dt>Interim XML-compatible code</dt>
  <dd><pre><code>
&lt;rbp-using&gt;YamatoDaiwa.Frontend.GUI_Components.Controls.Validatables.TextBox&gt;&lt;/rbp-using&gt;
&lt;rbp-using&gt;YamatoDaiwa.Frontend.GUI_Components.Controls.Buttons.Plain&gt;&lt;/rbp-using&gt;
&lt;rbp-using&gt;TasksSharedState = Client.SharedState.TasksSharedState&gt;&lt;/rbp-using&gt;
  </code></pre></dd>
  <dt>Output Razor Code</dt>
  <dd><pre><code>
@using YamatoDaiwa.Frontend.GUI_Components.Controls.Validatables.TextBox
@using YamatoDaiwa.Frontend.GUI_Components.Controls.Buttons.Plain
  </code></pre></dd>
</dl>


## Node.js API
### `InterimXML_CompatibleCodeNormalizer` class

Has just one public member – the public static method which does all the work. 
It accepts the XML-compatible code and, optionally, the options, and returns the output Razor code.

#### `normalize` static method

```
(
  XML_CompatibleCode: string,
  options: Readonly<{ defaultEmptyLinesDirectives?: ReadonlyMap<string, number>; }>
): string
```

<dl>

  <dt>Parameters</dt>
  <dd>
    <dl>
      <dt><code>XML_CompatibleCode</code></dt>
      <dd>
        <dl>
          <dt>Type</dt>
          <dd><code>string</code></dd>
          <dt>Is Required</dt>
          <dd>Yes</dd>
          <dt>Description</dt>
          <dd>
            The interim XML-compatible code. 
            If the source Pug code has been written according to the above conventions, the interim XML-compatible code
              can be generated by the plain Pug compiler.
          </dd>
        </dl>
      </dd>
      <dt><code>options</code></dt>
      <dd>
        <dl>
          <dt>Type</dt>
          <dd><code>object</code></dd>
          <dt>Is Required</dt>
          <dd>No</dd>
          <dt>Schema</dt>
          <dd><pre><code>{ defaultEmptyLinesDirectives: ReadonlyMap&lt;string, number&gt;; }</code></pre></dd>
          <dt>Properties</dt>
          <dd>
            <dl>
              <dt><code>defaultEmptyLinesDirectives</code></dt>
              <dd>
                <dl>
                  <dt>Type</dt>
                  <dd><code>Map</code></dd>
                  <dt>Keys</dt>
                  <dd>
                    Two tag names separated by <code>|</code>, e.g. <code>tagA|tagB</code>,
                      which means "between tag TagA and tag TagB".
                    Instead of the second tag, the wildcard "*" is supported, which means any tag.
                  </dd>
                  <dt>Value</dt>
                  <dd>The number of lines between the target tags</dd>
                  <dt>Description</dt>
                  <dd>The specification of how to insert the empty lines between the tags for readability.</dd>
                </dl>
              </dd>
            </dl>
          </dd>
        </dl>
      </dd>
    </dl>
  </dd>

</dl>
