import os
import subprocess
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.colors import LinearSegmentedColormap
import xarray as xr
import sys

def get_subdataset_name(hdf_path, keyword="Aerosol_Optical_Depth_Land_Ocean_Mean_Mean"):
    from osgeo import gdal
    ds = gdal.Open(hdf_path)
    subdatasets = ds.GetSubDatasets()
    for name, desc in subdatasets:
        if keyword in name or keyword in desc:
            return name
    if subdatasets:
        return subdatasets[0][0]
    return None

def convert_hdf(hdf_path, output_path):
    subdataset_name = get_subdataset_name(hdf_path)
    if not subdataset_name:
        print("No suitable subdataset found in HDF!")
        return None
    cmd = ['gdal_translate', subdataset_name, output_path]
    try:
        subprocess.run(cmd, check=True)
        print(f"Converted {subdataset_name} to {output_path}")
        return output_path
    except subprocess.CalledProcessError as e:
        print(f"Error converting {subdataset_name}: {e}")
        return None
def process_aerosol_data(hdf_path, output_path):
    base_name = os.path.splitext(os.path.basename(hdf_path))[0]
    netcdf_path = os.path.join(os.path.dirname(hdf_path), base_name + ".nc")
    if not os.path.exists(netcdf_path):
        result = convert_hdf(hdf_path, netcdf_path)
        if result is None:
            print("Conversion failed.")
            return
    else:
        print(f"NetCDF already exists: {netcdf_path}")
    ds = xr.open_dataset(netcdf_path)
    print(f"Processing {netcdf_path}")
    print(ds)
    var_name = list(ds.data_vars)[0]
    data = ds[var_name]
    fill_value = data.attrs.get('_FillValue', None)
    data_np = np.ma.masked_equal(data.values, fill_value) if fill_value is not None else data.values
    cmap = LinearSegmentedColormap.from_list(
        "strong_pink",
        [(0.0, "white"), (0.2, "#ff66cc"), (0.5, "#ff1493"), (1.0, "#cc0066")],
        N=256
    )
    plt.figure(figsize=(12, 6))
    plt.axis('off')
    plt.tight_layout(pad=0)
    plt.imshow(data_np, origin='lower',cmap=cmap,vmin=np.nanmin(data_np),vmax=np.nanmax(data_np))
    plt.savefig(output_path, bbox_inches='tight', pad_inches=0, transparent=True)
    plt.close()
    print(f"Saved {output_path}")
    return output_path

def nc_to_png(nc_path):
    base = os.path.basename(nc_path)
    date_part = "unknown"
    for part in base.split('.'):
        if part.isdigit() and len(part) == 8:
            date_part = part
            break
    output_name = f"overlay_{date_part}.png"
    static_dir = os.path.join(os.path.dirname(__file__), "../static")
    os.makedirs(static_dir, exist_ok=True)
    output_path = os.path.join(static_dir, output_name)
    process_aerosol_data(nc_path, output_path)
    return output_name

if __name__ == "__main__":
    if len(sys.argv) > 1:
        input_file = sys.argv[1]
        output_file = sys.argv[2] if len(sys.argv) > 2 else "global_aerosol.png"
        process_aerosol_data(input_file, output_file)
    else:
        filename = r"E:\Sky\PACE_OCI.20250811.L3m.DAY.AER_UAA.V3_1.0p1deg.NRT.nc"
        process_aerosol_data(filename, "global_aerosol.png")
