# Razor by Pug

## Content
### <kbd>Body</kbd>

The [`@Body` directive](https://learn.microsoft.com/en-us/aspnet/core/blazor/components/layouts?view=aspnetcore-10.0#create-a-layout-component).
Autocomplete-like.


### <kbd>inherits</kbd>

The [`@inherits` directive](https://learn.microsoft.com/en-us/aspnet/core/mvc/views/razor?view=aspnetcore-10.0#inherits).


### <kbd>layout</kbd>

The [`@layout` directive](https://learn.microsoft.com/en-us/aspnet/core/mvc/views/razor?view=aspnetcore-10.0#layout).

Copy the layout fully qualified name or path relative to the project root to get it automatically filled:

1. Right click to layout .razor-file
2. <kbd>Copy Path/Reference...</kbd>
3. <kbd>Path from Solution root</kbd> or <kbd>Path From Solution Root</kbd> or <kbd>Path From Repository Root</kbd>
4. Remove the part above the project.
   E. g. in `Implementation/Clients/MainApplication/Shared/Layouts/AccessControl/AccessControlLayout.razor`
   the part `Implementation/Clients/MainApplication/Shared/` must be removed the the project is below "Shared".

You can keep booth `/` and `.razor` filename extension because Pug mixin will take care about bringing the reference
  to valid Blazor format.


### <kbd>page</kbd>

THe [`@page` directive](https://learn.microsoft.com/en-us/aspnet/core/mvc/views/razor?view=aspnetcore-10.0#page).


### <kbd>StyleSheetsFromAssets</kbd>

Used to generate the `link` with rerencens to assets like:  

```cml
<link rel="stylesheet" href="@Assets["_content/MainApplication.Shared/layouts/AccessControlLayout.css"]" />
<link rel="stylesheet" href="@Assets["_content/MainApplication.Shared/pages/AccessControl/SigningInPage.css"]" />
```

Such syntax in not XML-compatible because including the nested quotes thus can not be retrieved from the pure Pug.
Ever [blazorfmt](https://www.nuget.org/packages/BlazorLore.Format.Cli/1.0.1) can't handle it.

Instead of the `href` attribute, this mixin renders `data-razor_asset="_content/( Specificed path )"`.
To convert it to `href="@Assets["_content/( Specificed path )"]"`, the additional tool require.
Currently, [@yamato-daiwa/automation](https://www.npmjs.com/package/@yamato-daiwa/automation), 
  the project building tool can do it since version **0.9.0**.


### <kbd>using</kbd>

The [@using directive](https://learn.microsoft.com/en-us/aspnet/core/mvc/views/razor?view=aspnetcore-10.0#using).
Accepts either string with single fully qualified name or the array of such names. 
