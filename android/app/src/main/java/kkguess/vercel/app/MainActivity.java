package kkguess.vercel.app;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // Prevent FirebaseAuthentication plugin load from crashing if google-services.json is absent.
        try {
            Class<?> firebaseAppClass = Class.forName("com.google.firebase.FirebaseApp");
            java.util.List<?> apps = (java.util.List<?>) firebaseAppClass
                .getMethod("getApps", android.content.Context.class)
                .invoke(null, this);
            if (apps != null && apps.isEmpty()) {
                Class<?> builderClass = Class.forName("com.google.firebase.FirebaseOptions$Builder");
                Object builder = builderClass.getDeclaredConstructor().newInstance();
                builderClass.getMethod("setApiKey", String.class).invoke(builder, "add-google-services-json");
                builderClass
                    .getMethod("setApplicationId", String.class)
                    .invoke(builder, "1:000000000000:android:0000000000000000");
                builderClass.getMethod("setProjectId", String.class).invoke(builder, "unconfigured");
                Object options = builderClass.getMethod("build").invoke(builder);
                Class<?> optionsClass = Class.forName("com.google.firebase.FirebaseOptions");
                firebaseAppClass
                    .getMethod("initializeApp", android.content.Context.class, optionsClass)
                    .invoke(null, this, options);
            }
        } catch (Exception ignored) {
            // Safe fallback if native Firebase classes are excluded
        }
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
    }
}
