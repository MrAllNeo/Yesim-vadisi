package com.mrallneo.yesimvadisi2;
import android.app.Activity;
import android.os.Bundle;
import android.view.*;
import android.webkit.*;
import android.widget.FrameLayout;
public final class MainActivity extends Activity {
 private WebView view;
 private void immerse(){
  getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
 }
 @Override public void onCreate(Bundle state){
  super.onCreate(state);
  FrameLayout parent=new FrameLayout(this);
  parent.setBackgroundColor(0xff073639);
  parent.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener(){
   public WindowInsets onApplyWindowInsets(View v, WindowInsets insets){
    if(android.os.Build.VERSION.SDK_INT>=28){
     DisplayCutout c=insets.getDisplayCutout();
     if(c!=null) v.setPadding(c.getSafeInsetLeft(),c.getSafeInsetTop(),c.getSafeInsetRight(),c.getSafeInsetBottom());
    }
    return insets;
   }
  });
  view=new WebView(this);
  view.setBackgroundColor(0xff073639);view.setOverScrollMode(View.OVER_SCROLL_NEVER);
  view.setVerticalScrollBarEnabled(false); view.setHorizontalScrollBarEnabled(false);
  WebSettings s=view.getSettings();
  android.content.pm.PackageInfo web=WebView.getCurrentWebViewPackage();
  boolean legacy=false;
  try { legacy=web!=null && Integer.parseInt(web.versionName.split("[.]")[0])<85; }
  catch(RuntimeException ignored) {}
  if(legacy)view.setLayerType(View.LAYER_TYPE_SOFTWARE,null);
  s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setBlockNetworkLoads(true);
  s.setAllowContentAccess(false);s.setAllowFileAccess(false);s.setAllowFileAccessFromFileURLs(false);
  s.setAllowUniversalAccessFromFileURLs(false);s.setTextZoom(100);s.setMinimumFontSize(1);
  s.setMediaPlaybackRequiresUserGesture(false);s.setSupportZoom(false);
  view.setWebViewClient(new WebViewClient(){
   @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
  });
  view.setWebChromeClient(new WebChromeClient());
  parent.addView(view,new FrameLayout.LayoutParams(-1,-1));
  setContentView(parent);immerse();
  view.loadUrl("file:///android_asset/index.html"+(legacy?"#lite":""));
 }
 @Override public void onResume(){super.onResume();if(view!=null){view.onResume();view.evaluateJavascript("window.running && running(true)",null);}}
 @Override public void onPause(){if(view!=null){view.evaluateJavascript("window.running && running(false)",null);view.onPause();}super.onPause();}
 @Override public void onWindowFocusChanged(boolean focus){super.onWindowFocusChanged(focus);if(focus)immerse();}
 @Override public void onBackPressed(){
  view.evaluateJavascript("window.back && back()",new ValueCallback<String>(){
   @Override public void onReceiveValue(String ok){if(!"true".equals(ok))finish();}
  });
 }
 @Override public void onDestroy(){if(view!=null){((ViewGroup)view.getParent()).removeView(view);view.destroy();view=null;}super.onDestroy();}
}
