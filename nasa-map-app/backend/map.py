import xarray as xr
import matplotlib.pyplot as plt
import cartopy.crs as ccrs
import numpy as np
from matplotlib.colors import LinearSegmentedColormap
filename=r"C:\Users\chinm\OneDrive\Documents\langchain\venv\Lib\site-packages\langchain\tools\nasa\PACE_OCI.20250811.L3m.DAY.AER_UAA.V3_1.0p1deg.NRT.nc"
def nc_to_png(nc_path):
    ds=xr.open_dataset(filename)
    print(ds)

    var_name=list(ds.data_vars)[0]
    data=ds[var_name]
    cmap = LinearSegmentedColormap.from_list(
        "strong_pink", 
        [
            (0.0, "white"), 
            (0.2, "#ff66cc"),  # light pink
            (0.5, "#ff1493"),  # deep pink
            (1.0, "#cc0066")   # dark magenta/pink
        ],
        N=256
    )
    plt.figure(figsize=(12,6))
    plt.axis('off')
    plt.tight_layout(pad=0)
    plt.imshow(
        data.values,
        origin='lower',
        cmap=cmap,
        extent=[data.lon.min(),data.lon.max(),data.lat.min(),data.lat.max()]
    )
    output_path=f"{nc_path}.png"
    plt.savefig(output_path,bbox_inches='tight',pad_inches=0,transparent=True)
    plt.close()
    return output_path