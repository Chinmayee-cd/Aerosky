from flask import Flask, request, jsonify
from flask_cors import CORS
import earthaccess
import os
import shutil
from map import nc_to_png
import datetime
app = Flask(__name__, static_folder="../static")
CORS(app)
@app.route('/api/nasa_download', methods=['POST'])
def nasa_download():
    print("Received /api/nasa_download request")
    try:
        req = request.get_json()
        if not req:
            return jsonify({"error": "No JSON payload received"}), 400
        username = req.get('username')
        password = req.get('password')
        date = req.get('date')
        if not username or not password or not date:
            return jsonify({"error": "Missing username, password, or date"}), 400
        try:
            login_response=earthaccess.login(username, password)
            print("Login response:", login_response )
        except Exception as e:
            print(f"Login failed: {e}")
            return jsonify({"error": f"Login failed: {str(e)}"}), 401
        if not login_response:
            return jsonify({"error": "Login failed"}), 401
        try:
            end = date
            start = (datetime.datetime.strptime(date, "%Y-%m-%d") - datetime.timedelta(days=7)).strftime("%Y-%m-%d")
            results = earthaccess.search_data(
                short_name="MOD08_D3",
                temporal=(start, end)
            )
            print("Search results:", results)
            if not results:
                print("No data found for the given date range")
                return jsonify({"error": "No data found for the given date range"}), 404

            local_files = earthaccess.download(results[0])
            if not local_files:
                print("Download failed")
                return jsonify({"error": "Download failed"}), 500
            local=local_files[0]

            static_hdf_path = os.path.join(app.static_folder, os.path.basename(local))
            if not os.path.exists(static_hdf_path):
                shutil.move(local, static_hdf_path)
            else:
                print(f"NetCDF already in static: {static_hdf_path}")
            overlay_filename=nc_to_png(static_hdf_path)
            static_overlay_path = os.path.join(app.static_folder, overlay_filename)
            if not os.path.exists(static_overlay_path):
                print(f"Overlay PNG not found: {static_overlay_path}")
                return jsonify({"error": "Overlay PNG not created"}), 500

            print(f"Returning overlay: {overlay_filename}, nc: {os.path.basename(static_nc_path)}")
            return jsonify({
                "overlayUrl": f"/static/{overlay_filename}",
                "ncUrl": f"/static/{os.path.basename(nc_path)}"
            })
        except Exception as e:
            print(f"Processing failed: {e}")
            return jsonify({"error": f"Processing failed: {str(e)}"}), 500
    except Exception as e:
        print(f"Unexpected server error: {e}")
        return jsonify({"error": f"Unexpected server error: {str(e)}"}), 500
@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({"status": "ok"})

if __name__ == '__main__':
    app.run(debug=True,use_reloader=False)