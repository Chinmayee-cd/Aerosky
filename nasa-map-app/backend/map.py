import xarray as xr
import matplotlib.pyplot as plt
import cartopy.crs as ccrs
import numpy as np
from matplotlib.colors import LinearSegmentedColormap
import os
import sys

def process_aerosol_data(filename, output_name):
    """Process aerosol NetCDF file and create PNG visualization"""
    ds = xr.open_dataset(filename)
    print(f"Processing {filename}")
    print(ds)
    
    var_name = list(ds.data_vars)[0]
    data = ds[var_name]
    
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
        vmin=np.nanmin(data.values),
        vmax=np.nanmax(data.values),
        extent=[data.lon.values.min(), data.lon.values.max(), data.lat.values.min(), data.lat.values.max()]
    )
    
    output_path = f"../public/{output_name}"
    plt.savefig(output_path, bbox_inches='tight', pad_inches=0, transparent=True)
    plt.close()
    print(f"Saved {output_path}")
    return output_path

# Default processing
filename=r"E:\Sky\PACE_OCI.20250811.L3m.DAY.AER_UAA.V3_1.0p1deg.NRT.nc"

# Process the default file
if __name__ == "__main__":
    if len(sys.argv) > 1:
        # Allow command line usage: python map.py filename output_name
        input_file = sys.argv[1]
        output_file = sys.argv[2] if len(sys.argv) > 2 else "global_aerosol.png"
        process_aerosol_data(input_file, output_file)
    else:
        # Default processing
        process_aerosol_data(filename, "global_aerosol.png")
