using System;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyVersion("1.16.0.0")]
[assembly: AssemblyFileVersion("1.16.0.0")]
[assembly: AssemblyTitle("银河系漫游模拟器")]
[assembly: AssemblyProduct("银河系漫游模拟器")]
[assembly: AssemblyDescription("银河航图 Windows 桌面版")]

internal sealed class GalaxyWindow : Form
{
    private const string AppTitle = "银河系漫游模拟器";
    private const string HostName = "milky-way-atlas.example";
    private const string Origin = "https://" + HostName;
    private const string RomanLink = "https://your-pixel-in-roman.sciencecloud.nasa.gov/";
    private const string AuthorZhiLink = "https://www.zhihu.com/profile/yang-jian-hui-57-71?zh_hide_nav_bar=true&qrcode=1&share_code=fFyIGY7fFZCS";
    private static readonly string ResourcesDirectory =
        Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "resources");

    private readonly WebView2 view = new WebView2();
    private readonly Icon appIcon;
    private bool fullscreen;
    private Rectangle windowBounds;
    private FormWindowState windowState = FormWindowState.Maximized;

    private GalaxyWindow()
    {
        Text = AppTitle;
        string iconPath = Path.Combine(ResourcesDirectory, "app.ico");
        appIcon = File.Exists(iconPath) ? new Icon(iconPath) : Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        if (appIcon != null) Icon = appIcon;
        ShowInTaskbar = true;
        StartPosition = FormStartPosition.Manual;
        AutoScaleMode = AutoScaleMode.Dpi;
        ClientSize = new Size(1100, 700);
        MinimumSize = new Size(480, 360);
        Screen screen = Screen.FromPoint(Cursor.Position);
        Rectangle workArea = screen.WorkingArea;
        int width = Math.Min(Width, workArea.Width);
        int height = Math.Min(Height, workArea.Height);
        windowBounds = new Rectangle(workArea.Left + (workArea.Width - width) / 2,
            workArea.Top + (workArea.Height - height) / 2, width, height);
        EnterFullscreen(screen);
        BackColor = Color.FromArgb(7, 9, 16);
        view.DefaultBackgroundColor = BackColor;
        view.Dock = DockStyle.Fill;
        Controls.Add(view);
        Shown += StartBrowser;
    }

    private async void StartBrowser(object sender, EventArgs args)
    {
        try
        {
            if (!File.Exists(Path.Combine(ResourcesDirectory, "index.html")) ||
                !File.Exists(Path.Combine(ResourcesDirectory, "solar", "index.html")))
                throw new DirectoryNotFoundException("请保留发布目录中的完整 resources 文件夹。");

            string profile = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "MilkyWayExplorer", "WebView2");
            var options = new CoreWebView2EnvironmentOptions(
                "--disable-background-networking --autoplay-policy=no-user-gesture-required", null, null, false);
            var environment = await CoreWebView2Environment.CreateAsync(null, profile, options);
            if (IsDisposed) return;
            await view.EnsureCoreWebView2Async(environment);
            if (IsDisposed) return;

            var browser = view.CoreWebView2;
            browser.Settings.AreDefaultContextMenusEnabled = false;
            browser.Settings.AreDevToolsEnabled = false;
            browser.Settings.AreBrowserAcceleratorKeysEnabled = false;
            browser.Settings.IsZoomControlEnabled = false;
            view.ZoomFactor = 1.0;
            browser.SetVirtualHostNameToFolderMapping(HostName, ResourcesDirectory, CoreWebView2HostResourceAccessKind.Deny);
            browser.NavigationStarting += (source, request) => { request.Cancel = !IsAppUrl(request.Uri); };
            browser.NewWindowRequested += (source, request) =>
            {
                request.Handled = true;
                if (!request.IsUserInitiated || (request.Uri != AuthorZhiLink && request.Uri != RomanLink)) return;
                try
                {
                    System.Diagnostics.Process.Start(new System.Diagnostics.ProcessStartInfo(request.Uri)
                    {
                        UseShellExecute = true
                    });
                }
                catch (System.ComponentModel.Win32Exception)
                {
                    MessageBox.Show(this, "无法打开默认浏览器，请手动访问 " + request.Uri, AppTitle,
                        MessageBoxButtons.OK, MessageBoxIcon.Information);
                }
            };
            browser.AddWebResourceRequestedFilter("http*", CoreWebView2WebResourceContext.All);
            browser.WebResourceRequested += (source, request) =>
            {
                if (!IsAppUrl(request.Request.Uri))
                    request.Response = environment.CreateWebResourceResponse(null, 403, "Forbidden", "");
            };
            browser.WebMessageReceived += ReceiveWebMessage;
            browser.NavigationCompleted += (source, navigation) =>
            {
                if (navigation.IsSuccess) PublishFullscreen();
            };

            // Forward F11 from both the galaxy page and the same-origin solar iframe.
            await browser.AddScriptToExecuteOnDocumentCreatedAsync(@"
                if (location.origin === '" + Origin + @"') {
                    window.addEventListener('keydown', event => {
                        if (event.key !== 'F11') return;
                        event.preventDefault();
                        if (!event.repeat) window.top.chrome.webview.postMessage('galaxy:toggleFullscreen');
                    }, true);
                }");
            if (!IsDisposed) browser.Navigate(Origin + "/index.html");
        }
        catch (WebView2RuntimeNotFoundException)
        {
            ShowStartupError("请安装 Microsoft Edge WebView2 Runtime，然后重新启动。");
        }
        catch (Exception error)
        {
            ShowStartupError(error.Message);
        }
    }

    private static bool IsAppUrl(string value)
    {
        Uri uri;
        return Uri.TryCreate(value, UriKind.Absolute, out uri) &&
            uri.Scheme == Uri.UriSchemeHttps && uri.IsDefaultPort && uri.Host == HostName;
    }

    private void ReceiveWebMessage(object sender, CoreWebView2WebMessageReceivedEventArgs message)
    {
        if (!IsAppUrl(message.Source)) return;
        if (message.WebMessageAsJson == "\"galaxy:toggleFullscreen\"")
            ToggleFullscreen();
        else if (message.WebMessageAsJson == "\"galaxy:exit\"")
            Close();
    }

    protected override bool ProcessCmdKey(ref Message message, Keys keyData)
    {
        if (keyData != Keys.F11) return base.ProcessCmdKey(ref message, keyData);
        ToggleFullscreen();
        return true;
    }

    private void ToggleFullscreen()
    {
        if (fullscreen)
        {
            FormBorderStyle = FormBorderStyle.Sizable;
            Bounds = windowBounds;
            WindowState = windowState;
            fullscreen = false;
        }
        else
        {
            windowState = WindowState;
            windowBounds = windowState == FormWindowState.Normal ? Bounds : RestoreBounds;
            EnterFullscreen(Screen.FromControl(this));
        }
        PublishFullscreen();
    }

    private void EnterFullscreen(Screen screen)
    {
        WindowState = FormWindowState.Normal;
        FormBorderStyle = FormBorderStyle.None;
        Bounds = screen.Bounds;
        fullscreen = true;
    }

    private void PublishFullscreen()
    {
        if (view.CoreWebView2 != null)
            view.CoreWebView2.PostWebMessageAsString(fullscreen ? "galaxy:fullscreen:on" : "galaxy:fullscreen:off");
    }

    private void ShowStartupError(string detail)
    {
        if (IsDisposed || Disposing) return;
        MessageBox.Show(this, "无法启动银河航图。\n\n" + detail, AppTitle,
            MessageBoxButtons.OK, MessageBoxIcon.Error);
        Close();
    }

    protected override void Dispose(bool disposing)
    {
        base.Dispose(disposing);
        if (disposing && appIcon != null) appIcon.Dispose();
    }

    [STAThread]
    private static void Main()
    {
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        using (var window = new GalaxyWindow())
            Application.Run(window);
    }
}
