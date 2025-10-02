from flask import Flask,request,jsonify
import earthaccess
from map import nc_to_png

app=Flask(__name__)

@app.route('/api/nasa_download',methods=['POST'])
def nasa_download():
    req=request.get_json()
    username=req['username']
    password=req['password']
    date=req['date']
    earthaccess.login(strategy='interactive',username=username,password=password)
    results=earthaccess.search_data(
        short_name="MODIS_AERO_L3",
        temporal=(date,date)
    )
    if not results:
        return jsonify({"error":"No data found for the given date"}),404
    local_nc=earthaccess.download(results[0])
    overlay_path=nc_to_png(local_nc)
    return jsonify({
        "overlayUrl":f"/static/{overlau_path}",
        "ncUrl":f"/static/{local_nc}"
    })