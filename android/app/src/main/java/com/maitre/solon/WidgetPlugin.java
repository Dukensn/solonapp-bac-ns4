package com.maitre.solon;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * WidgetPlugin
 * ─────────────
 * Plugin Capacitor natif qui reçoit les données de révision depuis JavaScript
 * et les transmet au widget d'écran d'accueil Android.
 *
 * Côté JS : registerPlugin('WidgetPlugin') → widgetService.ts
 * Côté Android : SharedPreferences "solon_widget" + broadcast AppWidget
 */
@CapacitorPlugin(name = "WidgetPlugin")
public class WidgetPlugin extends Plugin {

    /** Nom du fichier SharedPreferences partagé avec StudyWidget */
    public static final String PREFS_NAME = "solon_widget";

    /** Clé contenant le JSON des sujets à réviser */
    public static final String KEY_DATA   = "widget_data";

    /**
     * Reçoit le JSON depuis JavaScript, le sauvegarde en SharedPreferences
     * et déclenche une mise à jour immédiate de tous les widgets actifs.
     *
     * Appel JS : WidgetPlugin.updateData({ json: '{"subjects":[...]}' })
     */
    @PluginMethod
    public void updateData(PluginCall call) {
        String json = call.getString("json");
        if (json == null || json.isEmpty()) {
            call.reject("json is required");
            return;
        }

        Context ctx = getContext();

        // 1. Persister le JSON dans SharedPreferences (accessible par le widget)
        SharedPreferences prefs = ctx.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        prefs.edit().putString(KEY_DATA, json).apply();

        // 2. Envoyer le broadcast Android pour forcer la mise à jour du widget
        AppWidgetManager manager = AppWidgetManager.getInstance(ctx);
        ComponentName component  = new ComponentName(ctx, StudyWidget.class);
        int[] widgetIds          = manager.getAppWidgetIds(component);

        if (widgetIds.length > 0) {
            Intent intent = new Intent(ctx, StudyWidget.class);
            intent.setAction(AppWidgetManager.ACTION_APPWIDGET_UPDATE);
            intent.putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, widgetIds);
            ctx.sendBroadcast(intent);
        }

        call.resolve();
    }
}
